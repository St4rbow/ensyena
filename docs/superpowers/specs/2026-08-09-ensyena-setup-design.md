# Ensyena — Folder Structure & Initial Setup Design

- Date: 2026-08-09
- Status: approved and implemented (verified); feature scope continues in
  `2026-08-09-ensyena-app-design.md`
- Scope: folder structure + a runnable initial setup. Application features were out
  of scope for this document.

## Goal

Ensyena is an expense tracker & finance dashboard on the MERN stack (MongoDB,
Express.js, React.js, Node.js). This document defined the project foundation: folder
layout, tooling, and a minimal skeleton proven to run.

## Agreed decisions

| Topic | Decision |
|---|---|
| Language | TypeScript on client and server |
| Layout | npm workspaces: `client/` + `server/` in one repo |
| Dev MongoDB | Docker Compose (`mongo:8`, port 27017, persistent volume) |
| Setup depth | Runnable skeleton: health endpoint, DB connection, React boot, one dev command |

## Environment (recorded at design time)

- Node v24.13.0, npm 11.6.2
- Docker 29.6.0 available; no local `mongod` (hence MongoDB via Docker)
- git 2.54.0

## Folder structure

```
Ensyena/
├── package.json                  # workspaces ["client","server"]; scripts: dev, build, test
├── docker-compose.yml            # mongo:8, port 27017, volume ensyena_mongo_data
├── .gitignore
├── README.md
├── docs/superpowers/specs/
├── client/                       # React + Vite + TypeScript
│   └── src/ (main.tsx, App.tsx, lib/api.ts, components/, pages/, hooks/)
└── server/                       # Express + Mongoose + TypeScript
    └── src/
        ├── index.ts              # bootstrap: load env → connect DB → listen
        ├── app.ts                # express app separated from listen — testable with supertest
        ├── config/ (env.ts, db.ts)
        ├── routes/ (index.ts, health.route.ts)
        ├── middleware/ (errorHandler.ts)
        └── controllers/, models/ # empty at this stage
```

Domain folders were intentionally left empty: the structure anticipates features
without implementing them.

## Tooling

- Client: Vite `react-ts` template; server: Express + Mongoose + dotenv, `tsx watch`
  in dev, `tsc` for builds
- No `cors` package: the Vite dev proxy keeps requests same-origin
- Tests: vitest in both workspaces, supertest on the server
- Root: `concurrently`; latest stable versions resolved at install time

## Dev flow

1. `docker compose up -d` — MongoDB on `localhost:27017`
2. `cp server/.env.example server/.env` — defaults `MONGODB_URI=mongodb://localhost:27017/ensyena`, `PORT=5000`
3. `npm install` at the root, `npm run dev` — server :5000 + client :5173

Health contract: `GET /api/health` → `200 { "status": "ok", "db": "connected" | "disconnected" }`

## Error handling

- The server boots even when MongoDB is down; failures log a warning and the health
  endpoint reports `db: "disconnected"`
- `env.ts` validates environment variables with safe dev defaults
- `errorHandler.ts` is the single place unhandled request errors are dealt with

## Completion criteria (all verified 2026-08-09)

1. `docker compose up -d` runs the Mongo container ✓
2. `npm install` succeeds from the root ✓
3. `npm run dev` boots server and client ✓
4. `curl http://localhost:5000/api/health` → `{"status":"ok","db":"connected"}` ✓
5. The browser at :5173 renders the status page ✓
6. `npm run build` passes in both workspaces ✓
7. `npm test` passes ✓
