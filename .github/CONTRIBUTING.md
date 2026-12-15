# Contributing

Thanks for helping. This repository is the front-end of `franciscosolis.cl`: a
Vite + React + TypeScript site served by a Cloudflare Worker. The API it talks to
lives in [`api.franciscosolis.cl`](https://github.com/Im-Fran/api.franciscosolis.cl).

## Ground rules

- **English only** in code, comments, commits, PRs and docs (user-facing text
  goes through i18n, so it can still be translated).
- Keep a change small and focused; one concern per PR.
- Never commit secrets or real `.env` values.
- Respect accessibility: keyboard, contrast, reduced motion.

## Setup

Requires Node 22 and pnpm.

```bash
pnpm install
pnpm run dev
```

## Checks (run before opening a PR)

```bash
pnpm run lint
pnpm run build
```

## Structure

```
src/        the app (components, pages, i18n, lib)
public/     static assets
cdn/        files uploaded to cdn.franciscosolis.cl
scripts/    brand kit, icons and CDN sync
docs/       environments and design notes
```

## Branches and commits

- Branch from `dev`: `im-fran/<type>/<kebab-description>` (`feat`, `fix`,
  `chore`, `test`, `refactor`, `docs`, `perf`, `security`).
- Commits follow [Conventional Commits](https://www.conventionalcommits.org).
  PRs are merged with a merge commit, so **every** commit in the branch stays in
  `dev`'s history, not just the PR title.
- Commits must be signed. Open the PR against `dev`.

## Releases and deploys

Nothing deploys on a push. A deploy starts when a tag is pushed:

| Tag | Deploys to |
| --- | --- |
| `v1.4.0` | production (`franciscosolis.cl`) |
| `v1.4.0.dev` | development (`dev.franciscosolis.cl`) |

Create and push the tag with the helper (it checks the commit is on `dev`, that the tag is new, and
asks before pushing):

```bash
pnpm run release:tag 1.4.0 --dev --push   # development
pnpm run release:tag 1.4.0 --push         # production
```

The tagged commit must already be on `dev`. Tags are immutable — a failed deploy
is re-run from the Actions tab, or fixed with a new tag, never by moving one.

## Opening a PR

Fill in the template: what, why, how, and the checks you ran. Resolve every
review thread before merging.
