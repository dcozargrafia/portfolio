---
name: deploy
description: Takes a portfolio change all the way to cozar.dev (checks, commit, push, PR to main and production verification). Use it when a change in this repository is finished, and when asked to deploy, publish, ship to production, open the PR, check whether something is live on cozar.dev, find out why a Cloudflare build fails or roll back to an earlier version. Also use it when Dani says the PR is merged. Dani writes in Spanish, so it also applies to «despliega», «publica», «sube a producción», «abre la PR», «¿está ya en cozar.dev?», «falla el build», «vuelve a la versión anterior», «mergeado», «fusionado» and similar.
---

# Deploy cozar.dev

Merging into `main` deploys to production. Cloudflare does the rest; do not run `wrangler deploy`.

**Dani's only action is merging the PR.** Do everything else without asking for permission at each step: branch, commit, push, PR, check monitoring, verification and cleanup.

`docs/development-and-deployment.md` has the verification commands, rollback steps and known issues. Start at the step that applies: if Dani says «mergeado», go to step 3.

## Limits

- Never merge the PR or push to `main` unless Dani explicitly asks for it in that specific case.
- Ask for confirmation before a rollback or a manual deployment: both change production immediately.
- Do not ask Dani for tokens or keys. The build token lives in Cloudflare and is not needed to deploy.

## 1. Prepare

1. Review `git status` and the diff. Include only what belongs to the change; leave anything unrelated out and mention it.
2. Work in a branch (`feat/`, `fix/`, `docs/`, `chore/`) created from an up-to-date `origin/main`.
3. Run `pnpm install --frozen-lockfile`, `pnpm check` and `pnpm build`. Cloudflare does not run `pnpm check`, so this is the only barrier against type errors. Fix any failure before continuing.
4. Commit in English using Conventional Commits.

## 2. Open the PR

1. Push and open a PR against `main`, in English. If the branch already has an open PR, reuse it.
2. Wait for the `Workers Builds: portfolio` check. If it fails, look at the known issues and the log, fix it and push again. Never hand over a PR with a failed check as ready.
3. Give Dani the PR link, the preview link (from the Cloudflare bot comment) and a summary of what will change on the site. Remind them that merging publishes it.

If the environment can watch the PR, do so, to continue after the merge without Dani having to say anything.

## 3. Verify production

Follow "Verify production" in the document. Both checks are required:

1. The check on the **merge commit in `main`** is `success`. The PR check only covers the preview.
2. The HTML on cozar.dev matches a local build of that commit, for the home page and every changed page.

If the working tree has changes, build in a temporary worktree; do not discard or stash them.

If the check fails, cozar.dev keeps the previous version: fix the build in another PR, with no rollback. If the check is green but the site is broken, propose "Roll back".

## 4. Close

Once production is verified, switch to `main`, update it and delete the merged branch locally and on GitHub. Delete only this PR's branch, after confirming that its last commit is in `origin/main`.

Report which commit is live and the result of both checks. Do not say "deployed" if either is missing.
