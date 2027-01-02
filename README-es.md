# dsh-dida

> Gestiona tareas de TickTick directamente desde el encabezado de sesión: filtra, añade rápido, completa, reprograma, reordena arrastrando y pasa tareas a 11 herramientas de agente.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-dida?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-dida) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-dida/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-dida/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-dida?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-dida) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-dida?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-dida?ref=badge)

```sh
dsh plugin --profile web add dsh-dida
```

> Plugin comunitario, sin afiliación con DeepSeek. Repositorio canónico: [PerryLink/dsh-dida](https://github.com/PerryLink/dsh-dida) ([espejo en Gitee](https://gitee.com/perrylink/dsh-dida)). El paquete heredado `@perrylink/dsh-ticktick` está obsoleto.

![Real DSH Web UI screenshot: dsh-dida TickTick task panel open in a live session header](docs/assets/dsh-dida-hero-real.png)

*Captura real de la interfaz web de DSH (2026-12-13, DSH `dsh-v0.3.0-rc.1`): panel de tareas de TickTick abierto en el encabezado de sesión.*

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **3,554** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-dida); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Introducción

`dsh-dida` es un puente de tareas de TickTick (Dida365) para DeepSeek Harness. Añade un panel interactivo de tareas en el encabezado de sesión web, una tarjeta de configuración editable en vivo en la página de Plugins, 11 herramientas de agente `ticktick_*` y un `TicktickService` tipado sobre el endpoint MCP oficial de TickTick (`https://mcp.dida365.com`). Todas las lecturas y escrituras van directamente a tu cuenta en la nube de TickTick sin base de datos local de tareas.

## Inicio rápido

1. Instala el plugin en tu perfil Web y reinicia `dsh web`:

```sh
dsh plugin --profile web add dsh-dida
```

2. Obtén un token de API `dp_` desde TickTick Web (Avatar → Settings → Account & Security → API Token) y proporciónalo mediante cualquiera de estas tres fuentes (por orden de prioridad):
   - Campo secreto `token` en **Plugins → TickTick → Configure** (editable en vivo)
   - Variable de entorno `DIDA365_TOKEN`
   - Archivo de token (por defecto `$DSH_HOME/.ticktick-token`)
3. Haz clic en el botón `ticktick` del encabezado de sesión o invoca `ticktick_lists` en el chat para verificar la conectividad.

## Capacidades principales

- **Panel de tareas en el encabezado de sesión**: Filtrado por lista, cambio entre abiertas y completadas, búsqueda de texto completo, adición rápida con fecha límite opcional, cambio de estado, eliminación con confirmación, etiquetas de vencidas/hoy/mañana, reordenación mediante arrastrar y soltar, y pegado de token en un paso cuando no está configurado.
- **11 herramientas de agente `ticktick_*`**: Cubren estado, listas, tareas abiertas/completadas, creación, adición en lote, completado, eliminación, actualización de fechas límite, reordenación y búsqueda; disponibles automáticamente en Code Mode.
- **Recarga en caliente de token y protección de tareas**: Vuelve a leer el token Bearer en cada solicitud y reinicia el cliente ante HTTP 401 para que rotar el token no requiera reinicio; `protectedTaskIds` bloquea llamadas de modificación antes de realizar cualquier solicitud de red.
- **Soluciones alternativas para el servidor**: Gestiona automáticamente los errores de proyecto de `update_task` en el MCP de TickTick (mover a Inbox → actualizar → mover de vuelta) y muestra advertencias de validación por lista sin descartar datos silenciosamente.

## Cómo funciona

![dsh-dida architecture: session-header panel, 11 agent tools, and config card funnel through TicktickService guardrails and a streamable-HTTP MCP client to the official TickTick endpoint](docs/assets/dsh-dida-flow-v5-light.svg)

El panel del navegador (`ctx.remote.ticktick.*`), la tarjeta de configuración (`ctx.configForms`) y las herramientas de agente (`ctx.tools`) delegan en un único `TicktickService` respaldado por un cliente MCP HTTP en streaming minimalista conectado a `https://mcp.dida365.com`.

## Comandos, herramientas e interfaz

| Superficie | Tipo | Propósito |
|---|---|---|
| Panel `ticktick` | UI en encabezado de sesión | Filtrar listas, añadir rápido, completar, eliminar, reprogramar, reordenar y comprobar estado |
| Tarjeta Configure | Formulario en página Plugins | Editar en vivo el token secreto, archivo de token, endpoint e IDs protegidos; probar o borrar credenciales |
| `ticktick_status` / `ticktick_lists` / `ticktick_tasks` | Herramientas de solo lectura | Inspeccionar el estado de conexión, todas las listas y las tareas abiertas con advertencias por lista |
| `ticktick_completed` / `ticktick_search` | Herramientas de solo lectura | Consultar tareas completadas recientemente (30 días por defecto) y ejecutar búsqueda de texto completo |
| `ticktick_add` / `ticktick_batch_add` / `ticktick_complete` | Herramientas de escritura | Crear tareas individuales o en lote y marcar tareas como completadas |
| `ticktick_delete` / `ticktick_due` / `ticktick_reorder` | Herramientas de escritura | Eliminar tareas, establecer o borrar fechas límite y asignar el entero `sortOrder` |

## Configuración

A continuación se muestran las 6 claves de configuración más comunes. Para las 16 claves completas (incluidos 11 anclajes de nombres de herramientas MCP), consulta [docs/configuration.md](docs/configuration.md).

| Clave | Valor por defecto | Descripción |
|---|---|---|
| `token` | `''` | Token Bearer secreto en la tarjeta de configuración (máxima prioridad, editable en vivo) |
| `tokenFile` | `''` | Ruta a un archivo de token de una línea (vacío usa `$DSH_HOME/.ticktick-token`) |
| `mcpUrl` | `'https://mcp.dida365.com'` | URL del endpoint MCP oficial de TickTick |
| `toolCallTimeoutMs` | `30000` | Tiempo de espera por llamada `tools/call` en milisegundos (1000–300000) |
| `protectedTaskIds` | `[]` | IDs de tareas rechazados en todas las llamadas de escritura antes de salir a red |
| `tools.projects` | `''` | Nombre exacto de herramienta MCP para listas (dejar `tools.*` vacío para autodetección) |

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos declarados**: `browser:local-storage`, `settings:read`, `settings:write`, `network:https://mcp.dida365.com`; `dsh.capabilities` declara `network:egress` y `tools:register`.
- **Higiene de credenciales**: Los tokens permanecen locales en la configuración del host o en tu archivo de token y solo se envían como cabeceras Bearer a `mcp.dida365.com`; el formulario marca `token` con `role('secret')` para que el host lo enmascare al leerlo.
- **Alcance del endpoint**: Los endpoints internacionales de TickTick MCP no están probados; vuelve a verificar `list_completed_tasks_by_date`, `search` y `batch_add_tasks` con tokens reales mediante `probes/probe-queries.mjs` antes de publicar.

## Compatibilidad

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Client `web` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## Extensiones y uso avanzado

- **Proteger hitos críticos**: Añade los IDs de tareas importantes a `protectedTaskIds` para que ni el modelo ni clics accidentales en la interfaz puedan modificarlos o eliminarlos.
- **Tarjeta de configuración en Plugins**: Abre **Plugins → Dida → Configure** para probar la conectividad o borrar las credenciales guardadas en un clic (capturado en `docs/assets/dsh-dida-config-real.png`).

## Preguntas frecuentes

**P: ¿Necesito reiniciar DSH después de rotar mi token de API de TickTick?**
No. Los tokens se vuelven a leer en cada solicitud y las respuestas HTTP 401 reinician automáticamente el cliente MCP.

**P: ¿Desinstalar deja datos locales de tareas?**
No. Todas las tareas viven en tu cuenta en la nube de TickTick; haz clic en **Clear Credentials** en la tarjeta Configure antes de eliminar el plugin para borrar el token guardado.

## Ecosistema e interoperabilidad

`dsh-dida` forma parte de la familia de plugins DSH de PerryLink y se integra sin problemas con plugins de memoria, programación y flujos de trabajo. Consulta el catálogo completo de 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
```

Con licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
