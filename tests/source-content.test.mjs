import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

async function source(path) {
  return readFile(new URL(path, root), "utf8");
}

test("preserves the core learning surfaces", async () => {
  const [page, data, layout] = await Promise.all([
    source("app/page.tsx"),
    source("app/expert-data.ts"),
    source("app/layout.tsx"),
  ]);

  assert.match(page, /Mapa neuronal de la plataforma/);
  assert.match(page, /Preguntar antes de diseñar/);
  assert.match(page, /Casos para practicar criterio/);
  assert.match(page, /Diagnosticar por capas/);
  assert.match(page, /La salida exige evidencia/);
  assert.match(page, /OpenShift 4\.20\+/);
  assert.match(data, /Production Readiness Review/);
  assert.match(layout, /<html lang="es">/);
});

test("documents the public project boundaries", async () => {
  const [readme, governance, security] = await Promise.all([
    source("README.md"),
    source("docs/CONTENT-GOVERNANCE.md"),
    source("SECURITY.md"),
  ]);

  assert.match(readme, /aprendizaje continuo/i);
  assert.match(governance, /Privacidad/);
  assert.match(governance, /Baseline/);
  assert.match(security, /Datos sensibles/);
});
