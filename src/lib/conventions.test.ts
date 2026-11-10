import { describe, expect, it } from "vitest";
import { validateConventions, type ConventionFile } from "./conventions";

const validPackage = JSON.stringify({ dependencies: { "@radix-ui/react-tooltip": "1.0.0", "nextjs-toast-notify": "1.0.0" } });

function file(path: string, content: string): ConventionFile { return { path, content }; }

describe("repository conventions", () => {
  it("TC-016 accepts the approved primitive and logging owners", () => {
    expect(validateConventions([
      file("src/components/tooltip.tsx", 'import * as TooltipPrimitive from "@radix-ui/react-tooltip";'),
      file("src/components/notifications.ts", 'import { showToast } from "nextjs-toast-notify"; showToast.error("x"); showToast.warning("y");'),
      file("src/lib/logging.ts", "console.info(JSON.stringify({}));"),
      file("src/app/page.tsx", 'import { Tooltip } from "@/components/tooltip";'),
      file("src/app/page.test.tsx", 'import Tooltip from "react-tooltip"; console.log("fixture");'),
    ], validPackage)).toEqual([]);
  });

  it("TC-017 rejects alternate tooltips, success toasts, and raw console output", () => {
    const findings = validateConventions([
      file("src/components/tooltip.tsx", 'import * as TooltipPrimitive from "@radix-ui/react-tooltip";'),
      file("src/components/notifications.ts", 'import { showToast } from "nextjs-toast-notify"; showToast.error("x"); showToast.warning("y");'),
      file("src/app/page.tsx", 'import Tooltip from "react-tooltip"; import { toast } from "some-toast"; console.log("x"); toast.success("ok"); <button title="Legacy">Help</button>'),
    ], validPackage);

    expect(findings).toEqual([
      "src/app/page.tsx: Tooltip must come from the local Radix wrapper",
      "src/app/page.tsx: success toasts are forbidden; use inline status instead",
      "src/app/page.tsx: toast imports are restricted to nextjs-toast-notify in the notification wrapper",
      "src/app/page.tsx: use src/lib/logging.ts instead of direct console output",
      "src/app/page.tsx: use the Radix Tooltip wrapper instead of a native title tooltip",
    ]);
  });

  it("TC-018 reports missing dependencies, wrappers, and malformed package data", () => {
    const findings = validateConventions([file("src/app/page.tsx", "")], "{");
    expect(findings).toEqual([
      "Missing dependency: @radix-ui/react-tooltip",
      "Missing dependency: nextjs-toast-notify",
      "Missing local Tooltip wrapper: src/components/tooltip.tsx",
      "Missing notification wrapper: src/components/notifications.ts",
      "package.json is not valid JSON",
    ]);
  });

  it("TC-021 detects an incomplete notification owner", () => {
    expect(validateConventions([
      file("src/components/tooltip.tsx", 'import * as TooltipPrimitive from "@radix-ui/react-tooltip";'),
      file("src/components/notifications.ts", ""),
    ], validPackage)).toContain("src/components/notifications.ts: notification wrapper must use nextjs-toast-notify");
    expect(validateConventions([
      file("src/components/tooltip.tsx", 'import * as TooltipPrimitive from "@radix-ui/react-tooltip";'),
      file("src/components/notifications.ts", 'import { showToast } from "nextjs-toast-notify"; showToast.error("x");'),
    ], validPackage)).toContain("src/components/notifications.ts: notification wrapper must expose warning and error channels");
  });

  it("TC-080 rejects demo, account, or session copy from rendered UI", () => {
    const findings = validateConventions([
      file("src/components/tooltip.tsx", 'import * as TooltipPrimitive from "@radix-ui/react-tooltip";'),
      file("src/components/notifications.ts", 'import { showToast } from "nextjs-toast-notify"; showToast.error("x"); showToast.warning("y");'),
      file("src/app/page.tsx", '<p>Modo demo activo</p><p>Sesion local</p><p>Perfil de búsqueda</p><p>Cuenta local</p>'),
    ], validPackage);

    expect(findings).toContain("src/app/page.tsx: user-facing demo, account, or session copy is forbidden");
  });

  it("TC-081 allows external provider billing context", () => {
    expect(validateConventions([
      file("src/components/tooltip.tsx", 'import * as TooltipPrimitive from "@radix-ui/react-tooltip";'),
      file("src/components/notifications.ts", 'import { showToast } from "nextjs-toast-notify"; showToast.error("x"); showToast.warning("y");'),
      file("src/app/runs/page.tsx", '<p>No reemplaza la facturación de la cuenta en Apify.</p>'),
    ], validPackage)).toEqual([]);
  });
});

