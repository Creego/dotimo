# Dotimo

3D bathroom configurator demo (React, TypeScript, Three.js / WebGL). Runs locally.

Status: project setup from a React starter. The configurator itself is not built yet.

## Quick start

```bash
nvm install && nvm use          # Node from .nvmrc
npm i -g pnpm                   # pnpm picks the pinned version itself
pnpm install
cp .env.example .env            # variables are documented inside the file
pnpm dev                        # http://localhost:5173, any valid email + password logs in (demo, no backend)
```

### Or in Docker (live reload)

```bash
docker compose up               # http://localhost:5173, file changes on the host reload the page
docker compose down -v && docker compose up --build   # after changing dependencies
```

## Checks

```bash
pnpm typecheck                  # tsc (src, tests) + tsc (root configs, deploy)
pnpm lint                       # eslint --fix
pnpm lint:style                 # stylelint --fix
pnpm lint:fsd                   # Feature-Sliced Design layers (Steiger)
pnpm test                       # unit + integration
pnpm exec playwright install chromium && pnpm test:e2e   # e2e (+ accessibility, both themes)
brew install semgrep && pnpm semgrep                     # security rules
```

## Build

```bash
pnpm build                      # production build to dist/ (needs VITE_APP_URL for sitemap.xml)
pnpm preview                    # serve dist/ with the real security headers
pnpm analyze                    # bundle treemap in stats/bundle.html
```

The backend serves `dist/` and must send the headers from `dist/security-headers.json`.

## Editor

Open the folder in VS Code and accept the recommended extensions (`.vscode/extensions.json`). Workspace settings format on save (Prettier), fix with ESLint/Stylelint and use the project's TypeScript. `.vscode/launch.json` debugs the dev server in Chrome.
