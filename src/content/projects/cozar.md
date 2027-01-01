---
title: 'cozar'
summary: 'Sistema de diseño propio: tokens CSS en dos temas, tipografía editorial y reglas de identidad visual compartidas entre mis proyectos.'
order: 3
period: '2026'
status: 'En uso (v0.3.0)'
role: 'Diseño de sistema y paquete npm'
repoVisibility: 'private'
packageUrl: 'https://www.npmjs.com/package/@cozardev/tokens'
stack:
  - 'CSS'
  - 'Design tokens'
  - 'SVG'
  - 'IBM Plex'
specimen: true
---

## Problema

Al mantener varios proyectos propios quería una coherencia visual compartida —paleta, tipografía, espaciado, movimiento y temas claro/oscuro— sin copiar hojas de estilo de un repositorio a otro ni depender de un framework CSS concreto.

## Decisiones

- **Dos capas de tokens y cero JavaScript.** El paquete `@cozardev/tokens` publica solo `tokens.css` y `DESIGN.md`, sin paso de compilación. La capa base guarda valores crudos (`--canvas`, `--ink`, `--line`) y la capa semántica nombra el rol (`--background`, `--foreground`, `--border`, `--input`, `--ring`). Los componentes solo leen la segunda.
- **La elección del lector manda sobre el sistema.** Con tres selectores CSS (`:root`, `@media (prefers-color-scheme: dark)` excluyendo `data-theme='light'`, y `html[data-theme='dark']`), los componentes nunca escriben variantes de modo oscuro. Al cambiar de tema se desactivan las transiciones durante un frame (`data-theme-switching`) para evitar textos a medio cambiar sobre fondos ya actualizados.
- **Jerarquía por escala y tono, no por color.** Dos tipografías (IBM Plex Sans e IBM Plex Mono), dos pesos únicamente (400 y 500) y mono reservado exclusivamente a metadatos de 11 px en mayúsculas. El único color de acento (`--signal`) se gasta en el LED cuadrado de 7 px, el foco, el indicador activo y el hover del botón primario.
- **Accesibilidad medida en ambos temas.** Cada pareja de texto cumple WCAG AA en claro y oscuro, y existe un token separado (`--line-control` / `--input`) para el borde de controles de formulario, que debe alcanzar 3:1 bajo WCAG 1.4.11.
- **Corte biselado como mejora progresiva.** Los botones llevan la esquina inferior derecha cortada a 45° con `corner-shape: bevel` dentro de `@supports`. Nunca `clip-path`, porque recortaría el borde y el anillo de foco.
- **Separación legal y de versionado.** El paquete de tokens es público y MIT; el monograma, los logotipos y los favicons quedan fuera del paquete y fuera de cualquier licencia de código abierto.

## Resultado

`@cozardev/tokens` está publicado en npm y se consume tanto en CZFinance como en este propio portfolio. Las carencias que aparecen al construir una app real se registran como issues en el repositorio del sistema para refinar el paquete en lugar de inventar valores sueltos. Así llegaron a la versión 0.2.0 el espaciado vertical entre secciones, el ancho máximo de lectura, el tamaño del LED y los breakpoints de página, que faltaban al construir este portfolio.

## Qué aprendí

- **Documentar el porqué evita desviaciones.** Escribir `DESIGN.md` junto a `tokens.css` (incluyendo qué no está permitido, como usar `clip-path` o `#68758a` como color de texto) ahorra discusiones y mantiene los dos temas coherentes.
- **Las apps reales validan el sistema.** No hace falta diseñar veinte tokens de antemano: usar el paquete desde una segunda aplicación saca rápido a la luz lo que de verdad falta.
- **El soporte CSS real manda.** Si una propiedad visual como `corner-shape: bevel` aún no llega a todos los navegadores, diseñar un fallback limpio (esquina recta) es mejor que sacrificar accesibilidad.
