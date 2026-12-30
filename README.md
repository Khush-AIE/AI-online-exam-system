# Examly · AI Online Examination System

A responsive examination prototype based on the supplied project brief. The monorepo has two Vercel projects: `apps/web` (React + TypeScript) and `apps/api` (NestJS serverless function). No Docker is used.

## Included workflow

1. Teachers sign in, create an exam, upload a PDF, generate a draft question set, edit it, and publish it after review.
2. Students sign in, take a timed exam, grant camera permission, and see tab-switch warnings. Answers are cached in IndexedDB and synced when the API is connected.
3. Multiple-choice answers are scored against the answer key by the API. The dashboard displays results with Chart.js.

The API has a local sample-question fallback. Set `OPENAI_API_KEY` and `OPENAI_MODEL` on the API deployment to enable OpenAI question generation. When the web app is in browser-only demo mode, uploads use sample questions; PDF extraction is performed by the API. Camera monitoring is consent-based and best-effort. Face/phone detection and Amazon Rekognition identity checks are not implemented in this prototype. Socket.IO and BullMQ/Redis are listed in the technology brief but are not wired into the current server.

## Local development

Requirements: Node.js 20+, npm, and a PostgreSQL database. Redis is optional for local core flows.

```sh
cd apps/api
npm install
cp .env.example .env
npm run start:dev
```

In another terminal:

```sh
cd apps/web
npm install
cp .env.example .env
npm run dev
```

Set `DATABASE_URL` to a PostgreSQL database and use the same `JWT_SECRET` in the API. On first API startup, TypeORM synchronizes the development schema. Change `DB_SYNCHRONIZE=false` for production and manage schema changes with migrations before using a production database.

Demo accounts are seeded on API startup only when `SEED_DEMO=true`:

- Teacher: `teacher@examly.demo` / `Teacher123!`
- Student: `student@examly.demo` / `Student123!`

When the web app cannot reach its API, it automatically uses browser-only demo mode. Use the demo logins above; teacher-created exams can then be published and taken by the student demo account in the same browser. Demo-mode data stays in that browser's local storage and is not shared across devices.

## Vercel deployment

For the quickest prototype link, deploy only `apps/web` as a Vercel project; its demo mode works without a database or API deployment. Demo data is stored in the browser, so the teacher and student should use the same browser/device to share the prototype exam. For persistent, shared data, create the separate API project described below and connect PostgreSQL.

### Web project

- Root directory: `apps/web`
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL` to the deployed API origin, for example `https://examly-api.vercel.app/api`.
- Set `VITE_SOCKET_URL` only if using a Socket.IO service that supports persistent WebSocket connections. Vercel Functions do not host a persistent Socket.IO server.

### API project

- Root directory: `apps/api`
- Build command: `npm run build`
- Set `DATABASE_URL`, `JWT_SECRET`, `WEB_ORIGIN`, and `DB_SYNCHRONIZE=false`.
- Set optional `OPENAI_API_KEY`, `OPENAI_MODEL`, and `REDIS_URL` to enable those integrations. For background queues use managed Redis (such as ElastiCache) reachable from the deployment. Do not expose secrets to the web project.
- Set `SEED_DEMO=true` only for a disposable demo database.
- The API is exposed at `/api/*`.

PostgreSQL can be Amazon RDS as specified in the brief, but verify that the database is reachable from Vercel and use TLS/network rules that allow the deployment. Vercel serverless functions have execution limits; long-running AI grading should use a separately hosted worker with BullMQ/Redis. PDF parsing and generation are synchronous in this demo. For production, move uploads to private S3 and run AI jobs in the worker.

## Configuration

See `apps/api/.env.example` and `apps/web/.env.example`. Authentication uses Argon2 password hashes, Passport JWT, role checks, and server-side answer-key scoring. Uploaded source text is stored with the draft exam; avoid uploading sensitive documents to an untrusted deployment. More details: [project overview](docs/PROJECT_OVERVIEW.md), [API reference](docs/API_REFERENCE.md), and [Vercel deployment](docs/VERCEL_DEPLOYMENT.md).
