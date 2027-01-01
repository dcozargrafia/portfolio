# Development and deployment

How a change reaches [cozar.dev](https://cozar.dev).

```mermaid
flowchart LR
  A[working branch] -->|PR| B[main]
  B -->|automatic| C[cozar.dev]
  A -.->|automatic| D[preview]
```

`main` is the only permanent branch and the source of production. Every change is made in a short-lived branch and merged through a PR.

**Merging the PR deploys it.** There is no later step. If a change should not go live yet, leave its PR open.

There is no `develop` branch on purpose: one person maintains the project, it changes rarely, and PR previews already allow a review before publishing.

## Who does what

With Claude Code, merging is the only manual step:

| Step | Who |
| --- | --- |
| Branch, change, checks, commit, push and PR | Claude |
| Build and preview | Cloudflare |
| **Review the preview and merge the PR** | **Dani** |
| Deploy to cozar.dev | Cloudflare |
| Verify production and delete the branch | Claude |

Claude follows the [`deploy`](../.claude/skills/deploy/SKILL.md) skill.

## Working by hand

```bash
git switch main && git pull
git switch -c feat/change-name    # or fix/, docs/, chore/
pnpm install
pnpm dev
```

When the change is ready, check it, commit it and open the PR:

```bash
pnpm check                        # types and templates
pnpm build                        # real build, also validates the content
git push -u origin HEAD           # after committing
gh pr create
```

Commits and PR titles are in English and follow Conventional Commits: `fix: correct Cloudflare builds`.

**Cloudflare does not run `pnpm check`.** Run it yourself, because a type error will not stop a deployment.

Cloudflare adds a `Workers Builds: portfolio` check and a comment with the preview link to the PR. Merge once the check is green. GitHub does not enforce this: as of January 1, 2027, `main` is unprotected and a PR with a failed check can be merged.

## What Cloudflare does

A Worker named `portfolio` serves the static site. Workers Builds, Cloudflare's CI service, is connected to the GitHub repository; there are no GitHub Actions. On every push, it:

1. Installs dependencies and runs `pnpm build`, which generates `dist/`.
2. Publishes the result, depending on the branch:
   - **`main`:** runs `npx wrangler deploy`, which updates cozar.dev.
   - **Any other branch:** runs `npx wrangler preview`, which publishes a preview to a separate `workers.dev` URL. Production is not affected.
3. Reports the result to GitHub as a check on the commit.

This takes about half a minute. **If the build fails, nothing is deployed** and cozar.dev keeps the previous version.

| Setting | Location |
| --- | --- |
| Worker name, published folder, 404 page, previews | [`wrangler.jsonc`](../wrangler.jsonc) |
| Build commands, production branch and build token | Cloudflare: `portfolio` Worker → Settings → Builds |
| `cozar.dev` domain | Cloudflare: `portfolio` Worker → Settings → Domains & Routes |

- **Domain:** managed only in the dashboard. Do not add `routes` to `wrangler.jsonc`, because a deployment could overwrite the dashboard settings.
- **Build token:** the credential Workers Builds uses to deploy. It must belong to this project alone: if another project shares it, deleting or rolling it breaks deployments for both. Never store it in the repository.

## Verify production

A merged PR does not prove that the site was updated. Make both checks.

First, look at the check on the `main` commit, which is separate from the PR check. It must show `completed` and `success`:

```bash
gh api 'repos/{owner}/{repo}/commits/main/check-runs' \
  --jq '.check_runs[] | [.name, .status, .conclusion, .details_url] | @tsv'
```

Then, from an up-to-date `main`, confirm that the site serves that code:

```bash
pnpm install --frozen-lockfile && pnpm build
curl -s https://cozar.dev/ | diff - dist/index.html && echo 'Published'
```

An exact comparison works because the site is static. Repeat it for every page that changed: for example, compare `https://cozar.dev/proyectos/cozar/` with `dist/proyectos/cozar/index.html`.

## Roll back

**If the site is broken and it is urgent**, restore the previous version in Cloudflare: `portfolio` Worker → Deployments → three-dot menu of the last good version → Rollback. It is immediate and needs no build.

A rollback does not change the code. `main` still contains the bug, and **the next deployment will publish it again**. Fix it in Git too: click *Revert* on the PR that introduced it and merge the resulting PR, or open a new PR with a fix.

## Manual deployment

Use this only if Workers Builds is down and the change cannot wait. Log in first with `pnpm dlx wrangler login`.

```bash
git switch main && git pull
pnpm install --frozen-lockfile && pnpm build
pnpm dlx wrangler deploy
```

Wrangler publishes whatever is in `dist/`, whichever branch it came from. Always deploy from `main`.

## Known issues

| Symptom | Cause | Fix |
| --- | --- | --- |
| Install fails on Cloudflare but works locally | Cloudflare defaults to pnpm 9, which rejects a `pnpm-workspace.yaml` without `packages` | Keep `packages` in that file |
| The build works but the preview fails | `wrangler preview` requires a `previews` block | Keep `"previews": {}` in `wrangler.jsonc` |
| No check appears after a push | Cloudflare is disconnected from GitHub | Reconnect the repository in Settings → Builds |
| The build says its token was deleted or rolled | The token in Settings → Builds is no longer valid | Create a new one there and retry the build |
| `wrangler deploy` creates another Worker | `name` does not match the real Worker | Keep `"name": "portfolio"` in `wrangler.jsonc` |

For any other failure, the check's *Details* link opens the full log in Cloudflare.
