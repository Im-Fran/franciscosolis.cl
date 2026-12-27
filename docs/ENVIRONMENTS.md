# Environments

This site is deployed twice, from the same code, against two different APIs.

| | Production | Development |
|---|---|---|
| Worker | `franciscosolis` | `franciscosolis-dev` |
| Hostname | `franciscosolis.cl` | `dev.franciscosolis.cl` |
| API it talks to | `api.franciscosolis.cl` | `api-dev.franciscosolis.cl` |
| Built with | `pnpm run build` | `pnpm run build:dev` |
| Deployed by | `.github/workflows/deploy.yml` on a `vX.Y.Z` tag | the same workflow on a `vX.Y.Z.dev` tag |

The `-dev` suffix is not typed anywhere. `wrangler.jsonc` declares a named environment called
`dev`, and Wrangler appends the environment name to the Worker name.

## Which API a build talks to is decided by the build

This is the one thing to understand before changing any of it. The base URLs are Vite variables,
compiled into the bundle:

- `pnpm run build:dev` runs `vite build --mode dev`, which loads **`.env.dev`** — where every
  `VITE_*_BASE_URL` names `api-dev.franciscosolis.cl` — auth, CMS, marketplace, custom apps and
  notifications alike.
- `pnpm run deploy:dev` runs `wrangler deploy --env dev`, which selects the `env.dev` block in
  `wrangler.jsonc` — the Worker name and the `dev.franciscosolis.cl` route.

They are two halves of one decision. Running the second without the first puts the *production*
bundle on `dev.franciscosolis.cl`: it looks like it works, right up until a test writes to the real
database. The workflow always runs both, in that order.

`.env.dev` is committed, and the `.gitignore` carries an explicit exception for it. It holds
nothing but public base URLs — values that end up in JavaScript anybody can read — and the build
that produces `dev.franciscosolis.cl` has to be reproducible from the repository alone.

## `routes` is inherited, which is why the override matters

A named Wrangler environment inherits no bindings, but it *does* inherit `routes`. Without the
override in `env.dev`, the development Worker would claim `franciscosolis.cl` the first time it
deployed and serve the test build to everybody. The override is the load-bearing part of that
block, not decoration.

## The development stack has its own accounts

Signing in on `dev.franciscosolis.cl` goes to `api-dev`, which has its own auth database — its own
users, its own roles, and its own OAuth client applications. A client id is a row in that database,
so `franciscosolis-web` on dev is a *different* application from the production one, with its own
secret and its own redirect URIs. They are registered from the API repository
(`pnpm run applications -- … --dev --remote`); the README there has the commands.

Your production account does not exist on dev, and no amount of testing on dev can touch it. That
is the point.

## Deploys

`.github/workflows/ci.yml` runs lint, `build` and `build:dev` on every pull request and on every push to
`dev`. The deploy workflow runs lint and the target's build again, and stops before deploying if either
fails.

Nothing deploys on a push. `.github/workflows/deploy.yml` runs when a tag is pushed, and the tag picks
the stack: `v1.4.0` deploys **production**, `v1.4.0.dev` (a tag ending in `.dev`) deploys **development**.
Any other tag shape fails without deploying.
The tagged commit must already be on `dev`. Tags are immutable (the `Release Tags` ruleset), so a failed
deploy is re-run from the Actions tab on that tag, or replaced by a new one. This replaces Cloudflare's
Git integration for production: disable it in the dashboard, or each push to its branch deploys twice.

Each run writes `/version.txt` (tag and commit) into the build and fails unless the site serves it
after deploying.

The CDN bucket is shared by both sites, so `cdn/` is uploaded by production deploys only. If the
development site needs a new asset before that, run the **CDN** workflow by hand.

## Rolling back

Run the **Deploy** workflow from the Actions tab ("Run workflow") on the previous tag. It runs the
workflow file of that tag, and a production run re-uploads that tag's `cdn/` if the tag has the CDN
step. Uploads never delete, so assets added later stay in the bucket.

When a rebuild is too slow, `pnpm exec wrangler rollback` (add `--env dev` for development) puts the
previous Worker version back. It does not touch the CDN.

## Secrets

`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` belong in the GitHub environments `production`
and `development`, not in repository secrets, which any workflow on any branch can read. Restrict
`production` to tags `v*` and the branch `dev` (manual CDN runs), and `development` to tags `v*.dev`.
