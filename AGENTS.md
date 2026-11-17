# AGENTS.md

Rules for AI agents and people changing Ponder. Start with `README.md` for the stack and the layout.

## What this repository is

- Ponder runs on AppKeep only. `altstack.json` is the manifest: its `build` block builds the web app (`apps/web`) and the Worker (`appkeep/build.mjs`, from `appkeep/entry.mjs`), and `appkeep publish .` sends both with the source.
- Sign-in comes from AppKeep's identity headers (`PONDER_APPKEEP`). There is no password sign-in, Docker image or self-hosted Cloudflare deployment any more.
- The desktop app (`apps/desktop`, `crates/desktop-sidecar`) and the iOS app (`apps/ios`) stay in the repository but are listed in `altstack.json`'s `exclude`, so AppKeep never receives them. Keep their dependencies in their own `package.json` (for example `sharp` is in `apps/desktop`): AppKeep's review reads the root `package.json`.
- The interface is in English (with Japanese, Polish and Russian translations in `packages/shared/src/i18n`). Fonts are Latin: Inter and Geist Mono are bundled, and the optional fonts in `packages/shared/src/font-catalog-data.ts` load from a pinned CDN.

## Building and checking

- `bun install`, then `bun run build` (Node 24, or Node 22; the script sets `--experimental-strip-types`).
- `bun run typecheck` and `bun run test` must pass. `appkeep dev .` runs the app locally the way AppKeep does.
- The web build regenerates the poster template previews in `apps/web/src/assets/poster-template-previews` when poster or font code changes, with a headless Chromium from Playwright. Commit the new previews and `manifest.json` with the change.

## Change risk

- **Fix it in the product**: put fixes in the repository's code so every copy of the app gets them, not in local configuration.
- **Assess first**: before starting, state the value of the change, its scope, the worst outcome, how to roll it back and what you could not verify.
- **Be strict on core flows**: changes to data storage, authentication or migrations are high risk. Check the upgrade path from the current data, not only a fresh database.
- **No unsupported guarantees**: when verification is incomplete, say so. Never claim "does not affect existing users" without checking.

## Data and the server

- **Migrations**: when the database or seeds change, add a new, incrementally numbered SQL file under `migrations/`. Never change a migration that has already run.
- **Read budget**: backups, pagination, sync and polling must account for the reads of the whole operation. Don't repeat full scans or counts per page or per poll, and add regression tests for how reads grow with data.
- **AI requests**: AppKeep AI needs no key and is paid from the owner's balance. With the user's own key, call the model service from the client first, and fall back through the Ponder backend only for browser network or CORS limits. Once a response has started, never retry it through the backend.

## Interface

- The product should always feel reliable, predictable and certain.
- Reuse mature components (`shadcn/ui` first) instead of writing new ones, and wrap complex or repeated modules as standalone components.
- Never use the native HTML `title` for hover or focus hints: use the shadcn/ui Tooltip, and make hints visible on keyboard focus too.
- The logo mark color is `#07130B`; otherwise reuse the existing black and gray palette.
