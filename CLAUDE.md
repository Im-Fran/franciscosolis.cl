# CLAUDE.md

## LANGUAGE RULE — MANDATORY, NO EXCEPTIONS

ALL new code, comments, variable/function names, commit messages, PR descriptions and any other
written content in this repository MUST be in English, regardless of the language the user writes
to Claude Code in. Do not write Spanish (or any other language) into files, commits or code.

Existing Spanish content is translated when the file is touched for another reason; no mass
rewrite. User-facing text lives in the i18n resources and stays translatable, with English as the
source language.

## Repo purpose

Front-end of **franciscosolis.cl**: a Vite + React + TypeScript site served by a Cloudflare Worker,
talking to the API in `api.franciscosolis.cl`. See `docs/ENVIRONMENTS.md`.

## Commands

- `pnpm install`, `pnpm run dev`, `pnpm run lint`, `pnpm run build`.
- `build:dev` / `deploy:dev` target the development site (`dev.franciscosolis.cl`).

## Git and deploys

- `dev` is the default branch; never push to it directly. Branches are `im-fran/<type>/<kebab>`,
  commits are Conventional Commits, PRs are merged with a merge commit.
- CI (`.github/workflows/ci.yml`) runs lint, `build` and `build:dev` on pull requests and `dev`.
- Nothing deploys on a push. Pushing a tag does: `vX.Y.Z` → production, `vX.Y.Z.dev` → development
  (`.github/workflows/deploy.yml`). Tags are immutable.
