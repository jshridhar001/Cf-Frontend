# Contract Farming Frontend

Vite + React + TypeScript app for Bhatti Agritech contract farming ops.

## Scripts

| Script         | Description                           |
| -------------- | ------------------------------------- |
| `pnpm dev`     | Start the Vite dev server (port 3000) |
| `pnpm build`   | Typecheck and production build        |
| `pnpm preview` | Preview the production build          |
| `pnpm lint`    | Lint and format-check with Biome      |
| `pnpm format`  | Format with Biome                     |
| `pnpm test`    | Run Vitest                            |

## Stack

- React 19 + Vite 8 (React Compiler)
- TanStack Router, Query, Form, Table
- Better Auth client + Zustand bearer token store
- Tailwind CSS v4 + Shadcn UI
- Axios API client (`VITE_API_BASE_URL/api`)
- Biome (lint + format)

## Getting started

```bash
cp .env.example .env
pnpm install
pnpm dev
```

Auth uses Better Auth email sign-in. After login, the app stores a bearer token and loads the session via `GET /api/me`.

## Production env

Set these in your deploy environment before `pnpm build`:

| Variable               | Required            | Notes                             |
| ---------------------- | ------------------- | --------------------------------- |
| `VITE_API_BASE_URL`    | Yes                 | Backend origin, no trailing slash |
| `VITE_ENABLE_DEVTOOLS` | Recommended `false` | Disables TanStack devtools panel  |
| `VITE_APP_NAME`        | Optional            | UI display name                   |
| `VITE_APP_ENV`         | Optional            | Use `Production` in prod          |
