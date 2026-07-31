# Arquitectura

## Visión general

OpenShift Field Atlas es una aplicación web autocontenida construida con Next.js
y React. El contenido técnico reside junto al código y no requiere un backend.

```text
Navegador
   │
   ├── Página interactiva
   │     ├── mapa conceptual
   │     ├── discovery
   │     ├── casos y simuladores
   │     └── readiness y evidencia
   │
   ├── Estado de sesión en React
   └── Progreso local en el navegador

Next.js
   ├── app/page.tsx
   ├── app/expert-data.ts
   ├── app/globals.css
   └── recursos estáticos
```

## Componentes principales

### Modelo de conocimiento

`app/page.tsx` define nodos, relaciones, categorías, rutas y la lógica de
interacción del mapa. Cada nodo contiene:

- Nivel de profundidad.
- Resumen y relevancia consultiva.
- Preguntas de discovery.
- Prácticas recomendadas.
- Señales de riesgo.
- Entregable esperado.
- Referencias documentales.

### Contenido avanzado

`app/expert-data.ts` reúne casos, simulacros, evidencia, fuentes y preguntas
adicionales. La separación permite revisar contenido sin modificar el sistema
visual.

### Sistema visual

`app/globals.css` implementa:

- Paleta semántica por dominio.
- Tipografía editorial de alto contraste.
- Grafo navegable y panel de inspección.
- Breakpoints para escritorio, tablet y móvil.
- Estados de foco y soporte para movimiento reducido.
- Reglas específicas de impresión.

### Estado

El estado efímero vive en React. El progreso de aprendizaje se guarda únicamente
en el almacenamiento local del navegador. No se transmiten respuestas,
inventarios ni datos de usuario.

## Decisiones de diseño

- Sin backend para reducir superficie operativa y de seguridad.
- Sin telemetría ni analítica por defecto.
- Contenido versionado para hacer revisables los cambios técnicos.
- Enlaces a fuentes oficiales en lugar de copiar documentación.
- Interacciones progresivas para evitar una página puramente enciclopédica.

## Extensibilidad

Para sumar un dominio:

1. Definir su categoría y color semántico.
2. Agregar nodos y relaciones.
3. Incorporar preguntas, límites y fuentes.
4. Añadir un caso que exija aplicar el concepto.
5. Ejecutar la validación completa.
