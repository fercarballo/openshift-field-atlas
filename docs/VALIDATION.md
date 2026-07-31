# Validación

## Validación automatizada

```bash
pnpm check
```

El comando ejecuta:

1. ESLint.
2. Pruebas de estructura y contenido.
3. Build de producción de Next.js.

## Revisión de contenido

Para cada cambio técnico:

- Confirmar versión de OpenShift.
- Revisar documentación oficial enlazada.
- Distinguir requisito, recomendación y supuesto.
- Evitar promesas de portabilidad o disponibilidad sin condiciones.
- Verificar compatibilidad de operadores y componentes.
- Revisar terminología en español e inglés.

## Revisión de interfaz

Comprobar al menos:

- 1440 px de ancho.
- 1024 px de ancho.
- 375 px de ancho.
- Navegación por teclado.
- Foco visible.
- Contraste de texto y controles.
- Movimiento reducido.
- Scroll del mapa y del selector cromático.
- Impresión sin controles interactivos.

## Revisión de privacidad

Antes de publicar:

- Buscar secretos y archivos de entorno.
- Comprobar que no existan hosts ni rutas internas.
- Revisar imágenes y documentos adjuntos.
- Confirmar que los escenarios sean genéricos.
- Revisar el diff completo y los archivos versionados.
