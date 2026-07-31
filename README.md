# OpenShift Field Atlas

[![CI](https://github.com/fercarballo/openshift-field-atlas/actions/workflows/ci.yml/badge.svg)](https://github.com/fercarballo/openshift-field-atlas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1b211e.svg)](LICENSE)
[![OpenShift baseline](https://img.shields.io/badge/OpenShift-4.20%2B-8c302d.svg)](https://docs.redhat.com/en/documentation/openshift_container_platform/4.20)

Atlas visual e interactivo en español para el aprendizaje continuo de
arquitectura, migración, operación y consultoría técnica de OpenShift 4.20+.

![Vista general de OpenShift Field Atlas](public/og-semantic.png)

## Propósito

El proyecto organiza conceptos aislados en decisiones defendibles. Está pensado
para estudiar la plataforma como un sistema completo y practicar el criterio
necesario para discovery, diseño, migraciones y operación de día 2.

No reemplaza la documentación oficial, una assessment formal ni la validación
de compatibilidad de una versión concreta.

## Qué incluye

- Mapa conceptual con 32 nodos técnicos y relaciones por dominio.
- Arquitectura de control plane, compute plane, red y scheduling.
- ODF y Ceph: RBD, CephFS, RGW, PVC y ObjectBucketClaim.
- Estrategias de imágenes con registry integrado, Quay y entornos disconnected.
- Observabilidad con métricas, SLO, LokiStack y Dynatrace.
- Automatización con GitOps y Event-Driven Ansible.
- Discovery empresarial con 60 preguntas organizadas por dominio.
- Casos de migración, simulacros de diagnóstico y readiness review.
- Rutas de aprendizaje para fundamentos, migración y operación experta.

## Inicio rápido

Requisitos:

- Node.js 22 o superior.
- pnpm 10.

```bash
git clone https://github.com/fercarballo/openshift-field-atlas.git
cd openshift-field-atlas
pnpm install
pnpm dev
```

Abrí `http://localhost:3000`.

## Comandos

```bash
pnpm dev      # entorno local
pnpm lint     # análisis estático
pnpm test     # validaciones de contenido
pnpm build    # compilación de producción
pnpm check    # validación completa
```

## Estructura

```text
app/
  expert-data.ts   Casos, evidencia, fuentes y contenido avanzado
  globals.css      Sistema visual, accesibilidad y responsive design
  layout.tsx       Metadatos y layout raíz
  page.tsx         Atlas e interacciones
docs/
  ARCHITECTURE.md
  CONTENT-GOVERNANCE.md
  ROADMAP.md
  VALIDATION.md
public/
  og-semantic.png
tests/
  source-content.test.mjs
```

## Criterio editorial

OpenShift 4.20 es el baseline documental. Antes de aplicar un patrón se deben
revalidar la z-stream, el ciclo de vida, las matrices de compatibilidad, los
requisitos del proveedor y las restricciones del entorno.

Los ejemplos deben permanecer genéricos. No se aceptan nombres de clientes,
direcciones internas, credenciales, inventarios, topologías identificables ni
datos obtenidos de incidentes reales sin anonimización verificable.

La metodología completa está en
[Gobierno de contenido](docs/CONTENT-GOVERNANCE.md).

## Contribuir

Las correcciones técnicas, mejoras de accesibilidad y nuevos escenarios son
bienvenidos. Consultá [CONTRIBUTING.md](CONTRIBUTING.md) antes de abrir un pull
request.

## Aviso de marcas

OpenShift y Red Hat son marcas de Red Hat, Inc. Este proyecto es independiente
y no implica afiliación, certificación ni respaldo por parte de Red Hat.

## Licencia

Código publicado bajo la [licencia MIT](LICENSE). El contenido enlazado conserva
la licencia y los términos de sus respectivos propietarios.
