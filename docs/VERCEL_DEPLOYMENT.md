# Vercel deployment

No Docker is used. For a fast classroom/demo link, deploy only the web app; its browser-only fallback demonstrates the flow without a database. For shared, persistent accounts and results, deploy the API separately and connect PostgreSQL.

## Web app

1. Import the GitHub repository as a Vercel project.
2. Set **Root Directory** to `apps/web`.
3. Select Vite; use `npm run build` and output directory `dist`.
4. Leave `VITE_API_URL` unset for browser-only demo mode, or set it to the API URL ending in `/api`.
5. Deploy. The included `vercel.json` rewrites browser routes to `index.html`.

## API

1. Create a second Vercel project from the same repository with **Root Directory** `apps/api`.
2. Use `npm run build`.
3. Configure `DATABASE_URL`, a long random `JWT_SECRET`, `WEB_ORIGIN` (the web deployment origin), and `DB_SYNCHRONIZE=false`.
4. Optionally set `OPENAI_API_KEY` and `OPENAI_MODEL` for AI question generation. Keep secrets in the API project only.
5. Set the web project's `VITE_API_URL` to `https://<api-project>.vercel.app/api`, then redeploy the web project.

PostgreSQL must allow connections from the API runtime. Amazon RDS is supported by configuration, but the database networking/TLS setup must be verified for the chosen Vercel deployment. For production, use reviewed migrations instead of TypeORM synchronization.

## Prototype limits

- The browser-only demo stores data in local storage and IndexedDB on one browser/device.
- In browser-only demo mode, PDF upload is represented with sample questions; real PDF parsing happens in the API.
- OpenAI use requires a valid API key and may incur provider charges.
- Vercel Functions are not a persistent Socket.IO host. A separate service is needed for live sockets.
- BullMQ/Redis background grading, S3 storage, Rekognition liveness, and COCO-SSD detection are not wired into this prototype.
