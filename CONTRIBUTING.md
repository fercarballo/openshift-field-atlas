# Contribuir

Gracias por ayudar a mantener OpenShift Field Atlas preciso, accesible y útil.

## Antes de comenzar

1. Revisá los issues existentes.
2. Para cambios amplios, abrí primero una propuesta.
3. Basá afirmaciones técnicas en documentación oficial vigente.
4. No incluyas información de clientes o entornos identificables.

## Flujo de trabajo

Creá un fork desde GitHub y clonalo localmente:

```bash
git clone https://github.com/<usuario>/openshift-field-atlas.git
cd openshift-field-atlas
git checkout -b mejora/descripcion-breve
pnpm install
pnpm check
```

Luego abrí un pull request con:

- Problema o necesidad.
- Cambio propuesto.
- Fuente técnica utilizada.
- Versiones de OpenShift a las que aplica.
- Evidencia de validación.
- Capturas cuando cambie la interfaz.

## Criterios de aceptación

- El contenido distingue hechos, recomendaciones y supuestos.
- Las recomendaciones describen límites y condiciones de aplicación.
- Los enlaces apuntan preferentemente a documentación oficial.
- Los controles son utilizables con teclado.
- El texto conserva contraste y legibilidad.
- `pnpm check` finaliza correctamente.

## Estilo de contenido

- Español claro y profesional.
- Términos del producto conservados cuando una traducción genere ambigüedad.
- Ejemplos genéricos o completamente anonimizados.
- Sin afirmaciones comerciales absolutas.
- Sin credenciales, dominios internos, IP, identificadores de clúster o datos
  de incidentes reales.

## Commits

Usá mensajes breves y descriptivos:

```text
Documentar estrategia de registry disconnected
Corregir contraste del selector de dominios
Agregar caso de migración de máquinas virtuales
```

Al participar aceptás el [Código de conducta](CODE_OF_CONDUCT.md).
