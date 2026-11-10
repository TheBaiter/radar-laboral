export type ConventionFile = { path: string; content: string };

const tooltipWrapper = "src/components/tooltip.tsx";
const notificationWrapper = "src/components/notifications.ts";
const loggingModule = "src/lib/logging.ts";
const conventionModule = "src/lib/conventions.ts";
const forbiddenUiCopy = [/modo\s+(?:demo|de prueba)(?:\s+activo)?/i, /sesi[oó]n\s+(?:local|activa)/i, /perfil\s+(?:activo|de b[uú]squeda)/i, /contexto\s+local(?:\s+activo)?/i, /cuenta\s+(?:local|activa)/i];

function normalizedPath(path: string): string {
  return path.replaceAll("\\", "/");
}

function isTestFile(path: string): boolean {
  return /\.(test|spec)\.(ts|tsx)$/.test(path);
}

/** Finds forbidden UI primitive, toast, and unstructured logging regressions before commit. */
export function validateConventions(files: ConventionFile[], packageJson: string): string[] {
  const findings: string[] = [];
  let packageConfig: { dependencies?: Record<string, string>; devDependencies?: Record<string, string> } = {};
  try {
    packageConfig = JSON.parse(packageJson) as typeof packageConfig;
  } catch {
    findings.push("package.json is not valid JSON");
  }

  const dependencies = { ...packageConfig.dependencies, ...packageConfig.devDependencies };
  if (!dependencies["@radix-ui/react-tooltip"]) findings.push("Missing dependency: @radix-ui/react-tooltip");
  if (!dependencies["nextjs-toast-notify"]) findings.push("Missing dependency: nextjs-toast-notify");

  const paths = files.map((file) => normalizedPath(file.path));
  if (!paths.includes(tooltipWrapper)) findings.push(`Missing local Tooltip wrapper: ${tooltipWrapper}`);
  if (!paths.includes(notificationWrapper)) findings.push(`Missing notification wrapper: ${notificationWrapper}`);

  for (const file of files) {
    const path = normalizedPath(file.path);
    const isTooltipWrapper = path === tooltipWrapper;
    const isNotificationWrapper = path === notificationWrapper;
    const isLoggingOwner = path === loggingModule;
    const isConventionOwner = path === conventionModule;
    const isTest = isTestFile(path);

    if (!isTest && !isLoggingOwner && !isConventionOwner && /\bconsole\.(log|warn|error|info|debug)\s*\(/.test(file.content)) {
      findings.push(`${path}: use src/lib/logging.ts instead of direct console output`);
    }
    if (!isTest && /<(?:a|button|Link|input|select|span)\b[^>]*\btitle\s*=/.test(file.content)) {
      findings.push(`${path}: use the Radix Tooltip wrapper instead of a native title tooltip`);
    }

    if (isTest) continue;

    if (!isConventionOwner && forbiddenUiCopy.some((pattern) => pattern.test(file.content))) {
      findings.push(`${path}: user-facing demo, account, or session copy is forbidden`);
    }

    for (const match of file.content.matchAll(/from\s+["']([^"']*tooltip[^"']*)["']/gi)) {
      const source = match[1];
      const allowed = isTooltipWrapper ? source === "@radix-ui/react-tooltip" : source === "@/components/tooltip";
      if (!allowed) findings.push(`${path}: Tooltip must come from the local Radix wrapper`);
    }

    for (const match of file.content.matchAll(/from\s+["']([^"']*toast[^"']*)["']/gi)) {
      const source = match[1];
      if (!isNotificationWrapper || source !== "nextjs-toast-notify") {
        findings.push(`${path}: toast imports are restricted to nextjs-toast-notify in the notification wrapper`);
      }
    }

    if (isNotificationWrapper && !file.content.includes("nextjs-toast-notify")) {
      findings.push(`${path}: notification wrapper must use nextjs-toast-notify`);
    }
    if (isNotificationWrapper && (!file.content.includes("showToast.error") || !file.content.includes("showToast.warning"))) {
      findings.push(`${path}: notification wrapper must expose warning and error channels`);
    }
    if (/\b(?:showToast|toast|notifyToast)\.success\s*\(|\bnotifySuccess\s*\(/.test(file.content)) {
      findings.push(`${path}: success toasts are forbidden; use inline status instead`);
    }
  }

  return [...new Set(findings)].sort();
}

