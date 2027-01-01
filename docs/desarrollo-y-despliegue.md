# Desarrollo y despliegue

Cómo llega un cambio hasta [cozar.dev](https://cozar.dev).

```mermaid
flowchart LR
  A[rama de trabajo] -->|PR| B[main]
  B -->|automático| C[cozar.dev]
  A -.->|automático| D[vista previa]
```

Solo hay una rama permanente, `main`, y contiene lo que está publicado. Cada cambio se hace en una rama corta y entra por PR.

**Fusionar la PR es desplegar.** No hay ningún paso posterior.

No hay rama `develop` a propósito: el proyecto lo mantiene una persona y cambia poco. La vista previa de cada PR ya permite revisar antes de publicar. Si un cambio no debe salir todavía, su PR se queda abierta.

## Quién hace qué

Con Claude Code, la única acción manual es fusionar:

| Paso | Quién |
| --- | --- |
| Rama, cambio, comprobaciones, commit, push y PR | Claude |
| Build y vista previa | Cloudflare |
| **Revisar la vista previa y fusionar la PR** | **Dani** |
| Despliegue en cozar.dev | Cloudflare |
| Verificar producción y borrar la rama | Claude |

La skill [`deploy`](../.claude/skills/deploy/SKILL.md) contiene las instrucciones para Claude.

## El mismo proceso a mano

```bash
git switch main && git pull
git switch -c feat/nombre-del-cambio    # o fix/, docs/, chore/
pnpm install
pnpm dev                                # desarrollar

pnpm check                              # tipos y plantillas
pnpm build                              # build real; valida también el contenido
git push -u origin HEAD                 # tras hacer commit
gh pr create
```

Commits y títulos de PR siguen *conventional commits* en español: `fix: corregir los builds de Cloudflare`.

**Cloudflare no ejecuta `pnpm check`.** Un error de tipos no detiene el despliegue si no se comprueba antes.

En la PR aparecen el check `Workers Builds: portfolio` y un comentario con el enlace a la vista previa. Con el check en verde, fusiona. GitHub no obliga a nada de esto: a 1 de enero de 2027 `main` no está protegida y permite fusionar en rojo.

## Qué hace Cloudflare

La web es un sitio estático servido por un Worker llamado `portfolio`. Workers Builds, el servicio de CI de Cloudflare, está conectado al repositorio de GitHub. No hay GitHub Actions. Con cada push:

1. Instala las dependencias y ejecuta `pnpm build`, que genera `dist/`.
2. Según la rama:
   - **`main`:** ejecuta `npx wrangler deploy` y actualiza cozar.dev.
   - **Cualquier otra:** ejecuta `npx wrangler preview` y publica una vista previa en una URL `workers.dev` aparte, sin tocar producción.
3. Publica el resultado en GitHub como check del commit.

Tarda alrededor de medio minuto. **Si el build falla, no se despliega nada** y cozar.dev sigue con la versión anterior.

| Configuración | Dónde está |
| --- | --- |
| Nombre del Worker, carpeta publicada, página 404, vistas previas | [`wrangler.jsonc`](../wrangler.jsonc) |
| Comandos, rama de producción y token de los builds | Cloudflare: Worker `portfolio` → Settings → Build |
| Dominio `cozar.dev` | Cloudflare: Worker `portfolio` → Settings → Domains & Routes |

- **Dominio:** se gestiona solo en el panel. No añadas `routes` a `wrangler.jsonc`, porque un despliegue podría sustituir lo configurado allí.
- **Token:** es la credencial con la que Workers Builds publica. Debe ser exclusivo de este proyecto: si se comparte y se borra o se renueva desde otro, los despliegues de ambos dejan de funcionar. Nunca se guarda en el repositorio.

## Verificar producción

Una PR fusionada no garantiza que la web se haya actualizado. Primero, el check del commit de `main`, que es distinto del check de la PR:

```bash
gh api 'repos/{owner}/{repo}/commits/main/check-runs' \
  --jq '.check_runs[] | [.name, .status, .conclusion, .details_url] | @tsv'
```

Debe mostrar `completed` y `success`. Después, que la web sirve ese código. Desde `main` actualizado:

```bash
pnpm install --frozen-lockfile && pnpm build
curl -s https://cozar.dev/ | diff - dist/index.html && echo 'Publicado'
```

La comparación exacta funciona porque el sitio es estático. Compara también las páginas que hayan cambiado, por ejemplo `https://cozar.dev/proyectos/cozar/` con `dist/proyectos/cozar/index.html`.

## Volver atrás

**Si la web está rota y corre prisa**, restaura la versión anterior en Cloudflare: Worker `portfolio` → Deployments → menú de tres puntos de la versión buena → Rollback. Es inmediato y no necesita build.

Eso no cambia el código: `main` sigue teniendo el fallo y **el siguiente despliegue lo volverá a publicar**. Corrígelo también en Git: pulsa *Revert* en la PR que lo introdujo y fusiona la PR que se crea, o abre otra con el arreglo.

## Despliegue manual

Solo si Workers Builds no funciona y no se puede esperar. Necesita una sesión iniciada con `pnpm dlx wrangler login`.

```bash
git switch main && git pull
pnpm install --frozen-lockfile && pnpm build
pnpm dlx wrangler deploy
```

Wrangler publica lo que haya en `dist/`, sea de la rama que sea. Hazlo siempre desde `main`.

## Problemas conocidos

| Síntoma | Causa | Solución |
| --- | --- | --- |
| La instalación falla en Cloudflare pero no en local | Cloudflare usa pnpm 9 por defecto, que rechaza un `pnpm-workspace.yaml` sin `packages` | Mantener `packages` en ese archivo |
| Falla la vista previa, pero el build funciona | `wrangler preview` exige el bloque `previews` | Mantener `"previews": {}` en `wrangler.jsonc` |
| No aparece ningún check tras un push | Cloudflare está desconectado de GitHub | Reconectar el repositorio en Settings → Build |
| El build indica que el token se ha borrado o renovado | El token de Settings → Build ya no es válido | Crear otro ahí mismo y relanzar el build |
| `wrangler deploy` crea otro Worker | `name` no coincide con el Worker real | Mantener `"name": "portfolio"` en `wrangler.jsonc` |

Para cualquier otro fallo, el enlace *Details* del check abre el log completo en Cloudflare.
