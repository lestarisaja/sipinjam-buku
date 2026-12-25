// Membuat file js/env.js dari environment variable (Twelve-Factor III: Config).
// Urutan sumber nilai: environment variable sistem/platform > file .env > nilai default.
// Dipakai saat development (npm run dev) maupun saat build di platform (npm run build).
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const fromFile = {};
const envPath = path.join(root, ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) fromFile[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const get = (key, def) => (process.env[key] ?? fromFile[key] ?? def);

const env = {
  APP_ENV: get("APP_ENV", "production"),
  API_BASE: get("API_BASE", "") || null,
};

const out = `// File ini dibuat otomatis oleh scripts/build-config.js (npm run config).
// Jangan diedit manual: ubah nilainya lewat file .env atau environment variable.
window.ENV = ${JSON.stringify(env, null, 2)};
`;
fs.writeFileSync(path.join(root, "js", "env.js"), out);
console.log(`[config] js/env.js dibuat -> APP_ENV=${env.APP_ENV}, API_BASE=${env.API_BASE ?? "(mode demo)"}`);
