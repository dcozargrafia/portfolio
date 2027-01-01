---
name: deploy
description: Lleva un cambio del portfolio hasta cozar.dev (comprobaciones, commit, push, PR a main y verificación de producción). Úsala al terminar un cambio en este repositorio y cuando se pida desplegar, publicar, subir a producción, abrir la PR, comprobar si algo ya está en cozar.dev, averiguar por qué falla un build de Cloudflare o volver a una versión anterior. También cuando Dani diga que ya ha fusionado.
---

# Desplegar cozar.dev

Fusionar en `main` despliega en producción. Cloudflare hace el resto; no hay que ejecutar `wrangler deploy`.

**La única acción de Dani es fusionar la PR.** Haz todo lo demás sin pedir permiso para cada paso: rama, commit, push, PR, seguimiento del check, verificación y limpieza.

Los comandos de verificación, la vuelta atrás y los problemas conocidos están en `docs/desarrollo-y-despliegue.md`. Entra en el paso que corresponda: si Dani dice «mergeado», ve al 3.

## Límites

- No fusiones la PR ni hagas push a `main`, salvo que Dani lo pida expresamente para ese caso.
- Pide confirmación antes de un rollback o un despliegue manual: cambian producción al momento.
- No pidas a Dani tokens ni claves. El token de los builds vive en Cloudflare y no hace falta para desplegar.

## 1. Preparar

1. Mira `git status` y el diff. Incluye solo lo que pertenece al cambio; si hay algo ajeno, déjalo fuera y menciónalo.
2. Trabaja en una rama (`feat/`, `fix/`, `docs/`, `chore/`) creada desde `origin/main` actualizado.
3. Ejecuta `pnpm install --frozen-lockfile`, `pnpm check` y `pnpm build`. Cloudflare no ejecuta `pnpm check`, así que esta es la única barrera para los errores de tipos. Si algo falla, arréglalo antes de seguir.
4. Haz commit con *conventional commits* en español.

## 2. Abrir la PR

1. Haz push y abre la PR hacia `main`. Si la rama ya tiene una abierta, reutilízala.
2. Espera al check `Workers Builds: portfolio`. Si falla, mira los problemas conocidos y el log, corrige y vuelve a subir. No entregues una PR en rojo como lista.
3. Entrega a Dani el enlace de la PR, el de la vista previa (comentario del bot de Cloudflare) y qué cambiará en la web. Recuérdale que al fusionar se publica.

Si el entorno permite vigilar la PR, hazlo para continuar al fusionarse sin que Dani tenga que avisar.

## 3. Verificar producción

Sigue «Verificar producción» del documento. Hacen falta las dos comprobaciones:

1. El check del **commit de merge en `main`** está en `success`. El de la PR solo cubre la vista previa.
2. El HTML de cozar.dev coincide con un build local de ese commit, en la portada y en las páginas cambiadas.

Si el árbol de trabajo tiene cambios, haz el build en un worktree temporal; no los descartes ni los guardes en un stash.

Si el check falla, cozar.dev conserva la versión anterior: corrige el build en otra PR, sin rollback. Si está en verde pero la web ha quedado rota, propón «Volver atrás».

## 4. Cerrar

Cuando producción esté verificada, vuelve a `main`, actualízalo y borra la rama fusionada en local y en GitHub. Borra solo la de esta PR, tras comprobar que su último commit está en `origin/main`.

Informa de qué commit está publicado y del resultado de las dos comprobaciones. No digas «desplegado» si falta alguna.
