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
  { title: "Ejecutiva de ventas", company: "Mercado Sur", location: "Montevideo", tags: ["Comercio"], workMode: "Remoto", url: "https://empleo.example/2" },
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
    if (new URL(route.request().url()).origin === base) return route.continue();
    errors.push("External request");
    return route.abort();
  });
  const capture = async name => {
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 1366);
    await page.screenshot({ path: evidence + "/" + name + ".png", fullPage: true, animations: "disabled" });
    if (name === "resumen") await page.screenshot({ path: evidence + "/resumen-1366x768.png" });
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
  assert.ok(await page.locator("#dashboard-search").evaluate(input => input.clientWidth > 300));
  await capture("resumen");
  await open("/jobs");
  for (const index of offers.keys()) await link(index).waitFor();
  await capture("explorador");
  await page.getByLabel("Filtrar por fuente").selectOption("empleo.example");
  await page.getByLabel("Buscar empleos").fill("ventas");
  await page.getByRole("button", { name: "Actualizar catálogo" }).click();
  await page.getByText("1 oportunidad", { exact: true }).waitFor();
  await link(1).click();
  await page.getByRole("heading", { name: offers[1].title }).waitFor();
  await page.getByRole("button", { name: "Guardar " + offers[1].title }).click();
  await page.getByRole("button", { name: /Quitar .* de guardados/ }).waitFor();
  await capture("detalle");
  assert.equal(run("close", offers[1].url).readbackVerified, 1);
  await page.getByText(/Cerrada. Se conserva/).waitFor();
  assert.equal((await api("/api/jobs")).count, 2);
  assert.equal((await api("/api/jobs?view=archive")).count, 1);
  await open("/jobs?view=saved");
  await link(1).waitFor();
  await page.getByRole("link", { name: "Históricas", exact: true }).click();
  await page.getByRole("heading", { name: "Ofertas históricas" }).waitFor();
  await link(1).waitFor();
  await page.getByText("Histórica · Cerrada").waitFor();
  assert.equal(await page.locator(".sidebar a[aria-current=page]").innerText(), "Explorar");
  await capture("historicas");
  await page.getByLabel("Buscar empleos").fill("ventas");
  await page.getByLabel("Filtrar por fuente").selectOption("empleo.example");
  await writeFile(input, JSON.stringify({ version: 1, kind: "radar-offers", reviewedAt: new Date().toISOString(), offers: [offers[1]] }));
  assert.equal(run("refresh", input).readbackVerified, 1);
  await link(1).waitFor({ state: "detached" });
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
    ...offers[0], title: "Puesto de prueba " + index, url: "https://otro.example/" + index,
  }));
  await writeFile(input, JSON.stringify({ version: 1, kind: "radar-offers", reviewedAt: new Date().toISOString(), offers: more }));
  assert.equal(run("save", input).readbackVerified, 25);
  await page.getByRole("button", { name: "Nuevas", exact: true }).click();
  await page.getByRole("button", { name: "Mostrar más (12 de 28)" }).click();
  await page.getByRole("button", { name: "Mostrar más (24 de 28)" }).click();
  assert.equal(await page.locator("#oportunidades article").count(), 28);
  await open("/jobs");
  await page.getByRole("button", { name: "Siguiente" }).click();
  await page.getByText("Página 2 de 2 · 28 resultados").waitFor();
  assert.equal(await page.locator("article").count(), 4);
  await page.getByLabel("Buscar empleos").fill("no-existe");
  await page.getByText("No hay coincidencias").waitFor();
  await page.getByRole("button", { name: "Limpiar filtros" }).first().click();
  await page.getByText("Página 1 de 2 · 28 resultados").waitFor();
  assert.deepEqual(errors, []);
  process.stdout.write("28 offers, pagination and filter reset OK\n");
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
