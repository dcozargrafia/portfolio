---
title: 'CZFinance'
summary: 'Aplicación de finanzas personales con sincronización bancaria, revisión de movimientos y servidor MCP con OAuth 2.1.'
order: 1
period: '2026'
status: 'En uso diario'
role: 'Fork propio y mantenimiento'
repoVisibility: 'public'
repoUrl: 'https://github.com/dcozargrafia/czfinance'
liveUrl: 'https://finance.cozar.dev'
stack:
  - 'TypeScript'
  - 'TanStack Start'
  - 'Hono'
  - 'Cloudflare Workers'
  - 'D1 + Drizzle'
  - 'Better Auth'
  - 'MCP'
image: '../../assets/projects/czfinance-overview.png'
imageAlt: 'Vista general de CZFinance en modo demo y tema oscuro: saldo total, resumen del mes, cuentas bancarias y tarjeta de crédito con datos ficticios.'
imageCaption: 'Modo demo, con datos ficticios.'
forkOf:
  name: 'DQFinance'
  author: 'Diego Quintana'
  url: 'https://github.com/diegoquinfa/dqfinance'
---

## Problema

Quería llevar mis finanzas personales en una aplicación propia que funcionara bien en el día a día, permitiera revisar movimientos bancarios sin duplicados y pudiera consultarse desde asistentes de IA mediante MCP.

Empecé usando y aportando a **DQFinance**, de Diego Quintana. Llegó un punto en que los cambios que necesitaba se alejaban demasiado de la dirección original del proyecto y decidí mantener un fork independiente para adaptarlo sin fricciones.

## Qué viene de DQFinance y qué es mío

La base técnica y buena parte del dominio vienen del trabajo de Diego Quintana: la arquitectura sobre un único Worker de Cloudflare, las decisiones iniciales de dominio (D1–D16), el servidor MCP con OAuth 2.1, la importación CSV, los presupuestos, la base de notificaciones push y la consola de administración e invitaciones.

Antes del fork aporté tres cambios a su repositorio: el tema claro con capa de dos paletas y dos correcciones relacionadas con el registro e invitaciones.

Sobre esa base, en **CZFinance** he desarrollado:

- **Sincronización bancaria por usuario** con credenciales propias de Enable Banking, cifradas en base de datos con AES-GCM.
- **Bandeja «Por revisar»** para aceptar, descartar o emparejar como transferencias los movimientos que llegan del banco, con sugerencias aprendidas de título y categoría.
- **Transferencias recurrentes** y conversión de movimientos en transferencias con opción de deshacer.
- **Gasto por categoría** y cierre de cuentas, carteras o tarjetas (decisión D17) sin perder el histórico.
- **Exportación y borrado de datos** del usuario.
- **Identidad visual CZFinance** y migración a `@cozardev/tokens`.

## Decisiones

- **Fork explícito sin perseguir paridad.** El repositorio mantiene la licencia MIT de DQFinance y documenta en `docs/upstream.md` que upstream es una referencia de solo lectura: se traen correcciones puntuales de seguridad o errores, no sincronizaciones completas.
- **Un único origen en Cloudflare Workers.** La API (Hono), la autenticación (Better Auth), el servidor MCP y la web (TanStack Start) se despliegan juntos sobre D1 y R2.
- **Consistencia al deshacer.** Los movimientos del banco se almacenan en una tabla intermedia; aceptar un duplicado se omite y borrar o deshacer una transferencia devuelve la fila a la bandeja para no perder rastro contable.
- **Desarrollo apoyado en agentes de IA.** Parte del ritmo de iteración y documentación se apoya en agentes, con pruebas automatizadas, revisión de código y decisiones de producto tomadas a mano.

## Resultado

La aplicación está desplegada en `finance.cozar.dev` y se usa a diario por mí y un grupo pequeño de usuarios. El código es público y mantiene pruebas, comprobación de tipos y despliegue automatizado desde `main`.

## Qué aprendí

- **Mantener un fork exige decidir qué no sincronizar.** Intentar llevar paridad con upstream acaba costando más que mantener tu propia documentación de divergencias.
- **Los bordes de los datos reales mandan.** En cuanto conectas bancos aparecen textos largos, reintentos, consentimientos que caducan, errores 429 y movimientos duplicados que un flujo ideal no contempla.
- **Atribuir bien el trabajo importa.** Separar en el historial y en la documentación qué hizo el autor original y qué añadí yo es parte de respetar el software abierto.
