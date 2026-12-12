import { execFileSync } from "node:child_process";

// Inspect Git's index, not the working tree. No private contents are logged.
const git = (...args) => execFileSync("git", args, { maxBuffer: 32 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
const paths = (buffer) => buffer.toString("utf8").split("\0").filter(Boolean);
const normalize = (value) => value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();

function forbiddenPath(path) {
  const name = normalize(path);
  const parts = name.split("/");
  const base = parts.at(-1);
  return parts.includes("usuario") ||
    /^(?:data\/(?:local|agent-runs|agent-staging)|evidence)(?:\/|$)/.test(name) ||
    (base.startsWith(".env") && base !== ".env.example") ||
    /\.(?:pem|key|p12|pfx)$/.test(base) ||
    base === "memoria.md" ||
    /^(?:pre[-_ ]?entrevista|entrevista[-_ ]?laboral|memoria[-_ ]?personal)(?:[._ -]|$)/.test(base) ||
    /(?:^|[._ -])(?:cv|curriculum(?:[-_ ]?vitae)?|resume)(?:[._ -].*)?\.(?:pdf|docx?|odt|rtf|md|txt|json)$/.test(base);
}

function placeholder(value) {
  const text = value.trim().replace(/^['"]|['",;]$/g, "").trim();
  return !text || /^(?:null|undefined|unknown|not informed|no informado|n\/a|tbd|example|placeholder|replace[-_ ]with[-_ ].*|<[^>]+>|\[(?:placeholder|example|redacted|unknown|not informed|no informado)\]|\[\]|\{\}|\.{3}|\$\{[^}]+\})$/i.test(text);
}

// Deliberately narrow, recognizable fields; generic salary/location in public jobs is allowed.
const privateField = /^\s*(?:[-*]\s+)?(?:\*\*)?["']?(?:nombre(?: completo| del usuario)?|full[ _-]?name|user[ _-]?name|applicant[ _-]?name|personal[ _-]?(?:email|phone|address)|correo personal|telefono personal|domicilio personal|salario (?:pretendido|deseado|esperado|minimo)|pretension salarial|salary[ _-]?(?:expectation|floor)|desired[ _-]?salary|preferred[ _-]?locations?|ubicacion(?:es)? preferida(?:s)?|personal[ _-]?search[ _-]?criteria)["']?(?:\*\*)?\s*:\s*(?:\*\*)?(.+)$/i;
const privateJsonKey = /^(?:fullname|username|applicantname|personalemail|personalphone|personaladdress|salaryexpectation|salaryfloor|desiredsalary|preferredlocations?|personalsearchcriteria|pretensionsalarial|salariodeseado|ubicacionespreferidas?)$/;
function hasPrivateJson(value) {
  if (Array.isArray(value)) return value.some(hasPrivateJson);
  if (!value || typeof value !== "object") return false;
  return Object.entries(value).some(([key, item]) => {
    const privateKey = privateJsonKey.test(normalize(key).replace(/[ _-]/g, ""));
    const populated = item !== null && item !== undefined &&
      (typeof item === "string" ? !placeholder(item) : Array.isArray(item) ? item.length > 0 : typeof item === "object" ? Object.keys(item).length > 0 : true);
    return (privateKey && populated) || hasPrivateJson(item);
  });
}
const credentialField = /^\s*(?:OPENAI_API_KEY|APIFY_API_TOKEN|SUPABASE_SERVICE_ROLE_KEY|GITHUB_TOKEN|AWS_SECRET_ACCESS_KEY)\s*=\s*(.+)$/;

function forbiddenContent(path, buffer) {
  // Binary attachments cannot be reliably classified by a text heuristic.
  if (buffer.includes(0)) return false;
  const text = buffer.toString("utf8");
  if (/^\s*-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----\s*$/m.test(text)) return true;
  if (normalize(path).startsWith("agent/data/") && /"lastSearch"\s*:\s*\{/.test(text)) return true;
  if (/\.json$/i.test(path)) {
    try {
      if (hasPrivateJson(JSON.parse(text))) return true;
    } catch {
      // Non-JSON text still receives the line-based checks below.
    }
  }
  return text.split(/\r?\n/).some((line) => {
    const field = normalize(line).match(privateField);
    const credential = line.match(credentialField);
    return Boolean(field && !placeholder(field[1]) || credential && !placeholder(credential[1]));
  });
}

try {
  const tracked = paths(git("ls-files", "--cached", "-z"));
  const prohibited = tracked.filter(forbiddenPath);
  const changed = paths(git("diff", "--cached", "--name-only", "--diff-filter=ACMRT", "--no-renames", "-z", "--"));
  const suspicious = changed.filter((path) => !forbiddenPath(path) && forbiddenContent(path, git("show", `:${path}`)));
  if (prohibited.length || suspicious.length) {
    process.stderr.write(`Privacy check blocked commit: ${prohibited.length} prohibited indexed path(s), ${suspicious.length} staged file(s) with private-data signals. Review the staged diff locally; keep personal data in ignored usuario/ or data/ paths. No content is printed.\n`);
    process.exitCode = 1;
  } else {
    process.stdout.write("Privacy check passed.\n");
  }
} catch {
  process.stderr.write("Privacy check could not inspect the Git index; commit blocked.\n");
  process.exitCode = 1;
}
