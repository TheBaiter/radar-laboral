import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

// Exercise the production app and real CLI with one isolated synthetic catalog.
const key = "qa-" + randomUUID();
const catalog = "data/local/" + key + ".json";
const input = "data/agent-staging/" + key + ".json";
const evidence = "evidence/qa41";
await mkdir("data/agent-staging", { recursive: true });
await mkdir(evidence, { recursive: true });
// Chrome uses a Unix-domain socket under TMPDIR on Linux; keep the ignored project path short.
await mkdir("tmp", { recursive: true });
const temp = await mkdtemp(resolve("tmp", "q"));
process.env.TEMP = process.env.TMP = process.env.TMPDIR = temp;
const env = { ...process.env, RADAR_LOCAL_DATA_FILE: catalog, RADAR_DATA_MODE: "local", NEXT_TELEMETRY_DISABLED: "1" };
const run = (...args) => JSON.parse(execFileSync(process.execPath, ["--import", "tsx", "scripts/radar.ts", ...args], { env, encoding: "utf8" }));
const offers = [
  { title: "Auxiliar de administración", company: "Estudio Río", location: "Madrid", tags: ["Facturación"], workMode: "Híbrido", url: "https://www.empleo.example/1" },
  { title: "Ejecutiva de ventas", company: "Mercado Sur", summary: "El equipo comercial busca una persona para acompañar a clientes de la región y desarrollar nuevas cuentas. El trabajo incluye preparar propuestas, coordinar reuniones y dar seguimiento a las consultas.\n\nSe valora la experiencia en ventas consultivas y el manejo de herramientas de gestión comercial. El horario de trabajo es de lunes a viernes.", location: "Brasil, Chile, Colombia, Ecuador, México, Perú, Paraguay, Uruguay, Argentina", tags: ["Comercio"], workMode: "Remoto", url: "https://empleo.example/2" },
  { title: "Operario de planta", company: "Industrias Norte", location: "Lisboa", tags: ["Producción"], workMode: "Presencial", url: "https://industria.example/3" },
];
let browser, server;
try {
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  await new Promise(done => probe.close(done));
  const base = "http://127.0.0.1:" + port;
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], { env, stdio: "inherit", windowsHide: true });
  for (let i = 0; i < 60 && server.exitCode === null; i++) {
    if (await fetch(base + "/api/health").catch(() => null)) break;
    await delay(250);
  }
  const api = async path => {
    const response = await fetch(base + path);
    assert.equal(response.status, 200);
    return response.json();
  };
  assert.equal((await api("/api/jobs")).count, 0);
  const { chromium } = await import("playwright-core");
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === base) {
      if (route.request().method() !== "GET" || /^\/api\/(saved-jobs|offer-selections)/.test(url.pathname)) {
        errors.push("Unexpected write or marker request");
      }
      return route.continue();
    }
    errors.push("External request");
    return route.abort();
  });
  const capture = async name => {
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await page.evaluate(() => [innerWidth, innerHeight]), [1366, 768]);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    assert.equal(await page.locator(".sidebar, .company-mark").count(), 0);
    assert.doesNotMatch(await page.locator("body").innerText(), /Guardar|Seleccionar|Configuración|Históricas|Guardadas/);
    await page.screenshot({ path: evidence + "/" + name + ".png", fullPage: true, animations: "disabled" });
    if (["resumen", "explorador", "detalle"].includes(name)) await page.screenshot({ path: evidence + "/" + name + "-1366x768.png" });
    process.stdout.write(name + " OK\n");
  };
  const open = async path => {
    const response = await page.goto(base + path);
    assert.equal(response.status(), 200);
    await page.getByRole("button", { name: "Actualizar catálogo" }).waitFor();
  };
  const link = index => page.getByRole("link", { name: offers[index].title, exact: true });
  await open("/");
  await page.getByText("No hay ofertas activas", { exact: true }).waitFor();
  const filters = page.getByRole("button", { name: "Filtros", exact: true });
  await capture("vacio");
  await filters.click();
  await page.getByRole("button", { name: "Nuevas", exact: true }).click();
  await writeFile(input, JSON.stringify({ version: 1, kind: "radar-offers", reviewedAt: new Date().toISOString(), offers }), { flag: "wx" });
  assert.equal(run("validate", input).written, 0);
  assert.equal(run("save", input).readbackVerified, 3);
  for (const index of offers.keys()) await link(index).waitFor();
  assert.equal(await page.getByRole("button", { name: "Nuevas" }).getAttribute("aria-pressed"), "true");
  assert.equal(await page.getByText("Nueva", { exact: true }).count(), 3);
  assert.equal(run("stats").newActive, 3);
  assert.equal(run("stats").activeBySource.length, 2);
  assert.deepEqual((await api("/api/jobs")).jobs, run("list").jobs);
  assert.equal((await api("/api/jobs?source=empleo.example")).count, 2);
  assert.ok(await page.getByLabel("Buscar empleos").evaluate(input => input.clientWidth > 300));
  await capture("resumen");
  await open("/jobs");
  for (const index of offers.keys()) await link(index).waitFor();
  const posts = page.locator(".posts > article");
  assert.equal(await page.getByRole("table").count(), 0);
  assert.equal(await posts.count(), offers.length);
  assert.equal(await posts.getByText("Ver detalles").count(), 0);
  const postTitle = await posts.locator("h2").allTextContents();
  const boxes = await posts.evaluateAll(items => items.map(item => item.getBoundingClientRect().toJSON()));
  for (const [index, box] of boxes.entries()) {
    if (index) {
      assert.ok(box.top >= boxes[index - 1].bottom && box.left === boxes[0].left);
      assert.equal(await posts.nth(index).evaluate(el => getComputedStyle(el).borderTopWidth), "1px");
    }
    const post = posts.nth(index);
    const offer = offers.find(item => item.title === postTitle[index]);
    const preview = offer === offers[1] ? "Argentina" : offer.location;
    for (const field of [offer.company, preview, offer.workMode]) {
      assert.equal(await post.getByText(field, { exact: true }).count(), 1);
    }
    assert.equal(await post.locator(".post-source").innerText(), new URL(offer.url).hostname.replace(/^www\./, ""));
    assert.equal(await post.getByRole("link").count(), 1);
  }
  await capture("explorador");
  await filters.click();
  assert.ok(await page.locator("select").evaluateAll(selects => selects.length === 2 && selects.every(select => {
    const style = getComputedStyle(select);
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = style.font;
    return ctx.measureText(select.selectedOptions[0].text).width <= select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  })));
  await page.getByLabel("Filtrar por modalidad").selectOption("Remoto");
  await link(1).waitFor();
  assert.equal(await posts.count(), 1);
  assert.equal(await posts.locator(".post-source").innerText(), "empleo.example");
  await page.getByRole("button", { name: "Limpiar filtros" }).click();
  assert.ok(await page.getByLabel("Buscar empleos").evaluate(el => el === document.activeElement));
  await page.getByLabel("Filtrar por fuente").selectOption("empleo.example");
  await page.getByLabel("Buscar empleos").fill("Uruguay");
  await link(1).waitFor();
  assert.equal(await posts.count(), 1);
  assert.ok(await posts.locator(".place span").evaluate(el => el.getBoundingClientRect().height <= Math.ceil(parseFloat(getComputedStyle(el).lineHeight)) && el.scrollWidth <= el.clientWidth));
  await page.getByLabel("Buscar empleos").fill("ventas");
  await page.getByRole("button", { name: "Actualizar catálogo" }).click();
  await posts.first().waitFor();
  assert.equal(await posts.count(), 1);
  const dialog = page.getByRole("dialog");
  const path = await link(1).getAttribute("href");
  await link(1).click();
  await dialog.getByText(/lunes a viernes/).waitFor();
  await dialog.getByText(offers[1].location, { exact: true }).waitFor();
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({ state: "detached" });
  assert.ok(await link(1).evaluate(el => document.activeElement === el));
  assert.equal(await page.getByLabel("Buscar empleos").inputValue(), "ventas");
  for (const field of [".company", ".post-source", ".place", ".mode"]) {
    const box = await posts.locator(field).boundingBox();
    assert.ok(await page.evaluate(({ x, y, width, height }) =>
      !!document.elementFromPoint(x + width / 2, y + height / 2)?.closest("a"), box), field);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await dialog.getByRole("heading", { name: offers[1].title }).waitFor();
    await page.keyboard.press("Escape");
    await page.locator("dialog").waitFor({ state: "detached" });
  }
  const postBox = await posts.first().boundingBox();
  await posts.first().click({ position: { x: postBox.width - 18, y: postBox.height - 22 } });
  await dialog.waitFor();
  await page.mouse.click(20, 100);
  await page.locator("dialog").waitFor({ state: "detached" });
  await open(path);
  await page.getByText(/lunes a viernes/).waitFor();
  await open("/");
  await link(1).click();
  await dialog.getByRole("heading", { name: offers[1].title }).waitFor();
  assert.equal(await page.getByRole("link", { name: "Abrir publicación original" }).getAttribute("href"), offers[1].url);
  const closeBox = await dialog.locator(".dismiss").boundingBox();
  const sourceBox = await dialog.locator(".button-link").boundingBox();
  assert.ok(sourceBox.x + sourceBox.width < closeBox.x);
  await capture("detalle");
  assert.equal(run("close", offers[1].url).readbackVerified, 1);
  await dialog.getByText("Esta oferta ya no está disponible.").waitFor();
  await page.getByRole("button", { name: "Cerrar detalle" }).click();
  assert.equal((await api("/api/jobs")).count, 2);
  assert.equal((await api("/api/jobs?view=archive")).count, 1);
  for (const path of ["/jobs?view=saved", "/jobs?view=selected", "/jobs?view=archive", "/"]) {
    await open(path);
    await link(0).waitFor();
    assert.equal(await link(1).count(), 0);
    assert.equal(await posts.count(), 2);
  }
  await filters.click();
  await page.getByLabel("Buscar empleos").fill("ventas");
  await page.getByLabel("Filtrar por fuente").selectOption("empleo.example");
  await page.getByText("No hay coincidencias").waitFor();
  await writeFile(input, JSON.stringify({ version: 1, kind: "radar-offers", reviewedAt: new Date().toISOString(), offers: [offers[1]] }));
  assert.equal(run("refresh", input).readbackVerified, 1);
  await link(1).waitFor();
  assert.equal(await page.getByLabel("Buscar empleos").inputValue(), "ventas");
  assert.equal(await page.getByLabel("Filtrar por fuente").inputValue(), "empleo.example");
  assert.equal((await api("/api/jobs")).count, 3);
  assert.equal((await api("/api/jobs?view=archive")).count, 0);
  for (const path of ["/settings", "/providers", "/runs"]) {
    await open(path);
    await page.locator("h1").waitFor();
    await capture(path.slice(1));
  }
  assert.equal((await fetch(base + "/api/collections/run", { method: "POST" })).status, 410);
  await open("/");
  const more = Array.from({ length: 25 }, (_, index) => ({
    ...offers[0], summary: "Descripción extensa de la oferta. ".repeat(50), title: "Puesto de prueba " + index, url: "https://otro.example/" + index,
  }));
  await writeFile(input, JSON.stringify({ version: 1, kind: "radar-offers", reviewedAt: new Date().toISOString(), offers: more }));
  assert.equal(run("save", input).readbackVerified, 25);
  await posts.nth(11).waitFor();
  assert.equal(await posts.count(), 12);
  const initialHtml = await (await fetch(base + "/")).text();
  assert.ok(!initialHtml.includes("Descripción extensa"));
  assert.equal((initialHtml.match(/<article /g) ?? []).length, 12);
  const second = await api("/api/jobs?offset=12");
  assert.equal(second.jobs.length, 12);
  assert.equal(second.count, 28);
  assert.ok(!("description" in second.jobs[0]));
  const search = page.getByLabel("Buscar empleos");
  const lateJob = (await api("/api/jobs?offset=24")).jobs.at(-1);
  const stale = page.waitForRequest(req => new URL(req.url()).searchParams.get("q") === "obsoleto");
  let resume;
  const delayed = new Promise(resolve => { resume = resolve; });
  await page.route("**/api/jobs?offset=0*q=obsoleto*", async route => {
    await delayed;
    await route.fulfill({ json: { jobs: [], count: 0 } });
  }, { times: 1 });
  await search.fill("obsoleto");
  await stale;
  await search.fill(lateJob.title);
  resume();
  await page.getByRole("link", { name: lateJob.title, exact: true }).waitFor();
  await search.fill("");
  await posts.nth(11).waitFor();
  const nextPage = "**/api/jobs?offset=12*";
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route(nextPage, async route => {
    await pending;
    await route.fulfill({ json: second });
  }, { times: 1 });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.locator(".skeleton").waitFor();
  await page.locator(".skeleton").scrollIntoViewIfNeeded();
  await page.screenshot({ path: evidence + "/skeleton-1366x768.png" });
  release();
  await posts.nth(23).waitFor();
  assert.equal(await posts.count(), 24);
  await page.route("**/api/jobs?offset=24*", route => route.fulfill({ body: "invalid JSON", status: 200 }), { times: 1 });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const retry = page.getByRole("button", { name: "Reintentar" });
  await retry.waitFor();
  assert.equal(await posts.count(), 24);
  await retry.click();
  await posts.nth(27).waitFor();
  const postTitleLink = page.locator(".job-title").filter({ hasText: "Puesto de prueba" }).last();
  await postTitleLink.scrollIntoViewIfNeeded();
  const offset = await page.evaluate(() => scrollY);
  await postTitleLink.click();
  await dialog.locator("article").waitFor();
  await dialog.getByText(/Descripción extensa/).waitFor();
  await dialog.locator("article").evaluate(el => el.scrollTop = el.scrollHeight);
  assert.ok(await dialog.locator("article").evaluate(el => el.scrollTop > 0));
  await page.getByRole("button", { name: "Cerrar detalle" }).click();
  await page.locator("dialog").waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => scrollY), offset);
  await page.getByLabel("Buscar empleos").fill("no-existe");
  await page.getByText("No hay coincidencias").waitFor();
  await page.getByRole("button", { name: "Limpiar filtros" }).first().click();
  await posts.nth(11).waitFor();
  assert.deepEqual(errors, []);
  process.stdout.write("28 offers, continuous scroll, modal and filter reset OK\n");
} finally {
  await browser?.close();
  if (server && server.exitCode === null) {
    server.kill();
    await once(server, "exit");
  }
  await rm(input, { force: true });
  await rm(catalog, { force: true });
  await rm(temp, { recursive: true, force: true, maxRetries: 3 });
}
