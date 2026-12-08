// Revisa que no falte ni esté roto ningún recurso antes de empaquetar la app.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const www = resolve(dirname(fileURLToPath(import.meta.url)), "..", "www");
const fallos = [];
const leer = (f) => readFileSync(join(www, f), "utf8");
const exigir = (f, de) => existsSync(join(www, f)) || fallos.push(`falta ${f} (pedido en ${de})`);

const html = leer("index.html");
const refs = [...html.matchAll(/<(?:script|link)[^>]+?(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
for (const ref of refs) {
  if (/^https?:/.test(ref)) fallos.push(`recurso de internet: ${ref} (el juego debe abrir sin conexión)`);
  else exigir(ref, "index.html");
}
for (const js of refs.filter((r) => r.endsWith(".js") && existsSync(join(www, r)))) {
  try {
    new vm.Script(leer(js), { filename: js });
  } catch (e) {
    fallos.push(`${js}: ${e.message}`);
  }
}
for (const css of readdirSync(join(www, "css"))) {
  for (const m of leer("css/" + css).matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
    if (!m[1].startsWith("data:") && !m[1].startsWith("#")) exigir(join("css", m[1]), "css/" + css);
  }
}
try {
  const manifiesto = JSON.parse(leer("models/manifest.json"));
  for (const [ranura, m] of Object.entries(manifiesto.modelos || {}))
    if (m && m.archivo) exigir("models/" + m.archivo, `models/manifest.json → ${ranura}`);
} catch (e) {
  fallos.push("models/manifest.json: " + e.message);
}

if (fallos.length) {
  console.error("Recursos con problemas:\n  " + fallos.join("\n  "));
  process.exit(1);
}
console.log(`Recursos en orden: ${refs.length} archivos enlazados.`);
