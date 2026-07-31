# Gobierno de contenido

## Objetivo

Mantener el atlas útil para aprendizaje y discusión técnica sin convertir
recomendaciones contextuales en reglas universales.

## Baseline

El contenido utiliza OpenShift Container Platform 4.20 como baseline. Una
referencia `4.20+` expresa continuidad temática, no compatibilidad automática
con versiones futuras.

## Jerarquía de fuentes

1. Documentación y release notes oficiales de Red Hat.
2. Matrices de compatibilidad y lifecycle oficiales.
3. Documentación oficial de componentes integrados.
4. Prácticas operativas reproducibles con condiciones explícitas.

Blogs, presentaciones y experiencia de campo pueden orientar una investigación,
pero no deben ser la única fuente de una afirmación normativa.

## Reglas editoriales

Cada recomendación debería indicar:

- Problema que resuelve.
- Condiciones en las que aplica.
- Límites o contraejemplos.
- Evidencia que permite validarla.
- Versión y fuente.

Los valores numéricos de capacidad, alertas o umbrales deben presentarse como
puntos de partida, nunca como defaults universales.

## Privacidad

No se aceptan:

- Nombres de clientes o proveedores asociados a un cliente.
- Dominios, IP, rutas, inventarios o identificadores internos.
- Credenciales, tokens, certificados o fragmentos de configuración sensibles.
- Capturas de consolas con información identificable.
- Descripciones de incidentes que permitan reconocer a la organización.

Los escenarios deben ser ficticios, genéricos o anonimizados de forma
irreversible.

## Cadencia de revisión

- Revisión trimestral de enlaces y lifecycle.
- Revisión por cada nueva minor relevante de OpenShift.
- Revisión inmediata ante una corrección de seguridad o deprecación importante.
- Issue de seguimiento para afirmaciones pendientes de validación.

## Estado de una afirmación

- **Validada:** respaldada por fuente oficial vigente.
- **Práctica de campo:** recomendación contextual con límites documentados.
- **Hipótesis:** idea que requiere evidencia antes de incorporarse como guía.
- **Obsoleta:** se conserva sólo en historial y se retira del atlas.
