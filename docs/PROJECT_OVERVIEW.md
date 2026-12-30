# Examly project overview

## Purpose

Examly is a prototype for the AI-powered online examination workflow described in the project brief. Teachers prepare and approve assessments, students take timed exams, and objective answers are checked against a stored answer key.

## User journeys

### Teacher

1. Sign in with a teacher account.
2. Create an exam and set the subject, time limit, and tab-switch limit.
3. Upload a PDF. With the API connected, its text is extracted and stored on the draft.
4. Generate questions, edit wording/options/answer keys, and publish when reviewed.
5. Review submissions and export results as CSV.

### Student

1. Sign in with a student account and open a published exam.
2. Grant camera permission and accept the exam monitoring notice.
3. Answer the multiple-choice questions before time expires.
4. Answers are cached in IndexedDB; when the API is reachable, they are also saved server-side.
5. Submit the exam to see the score.

## Technology map

| Area | Technology | Prototype status |
| --- | --- | --- |
| Web UI | React, TypeScript, Vite | Implemented |
| API | Node.js, NestJS | Implemented; deploy separately for persistent data |
| Database | PostgreSQL, TypeORM | Implemented in API; needs a configured PostgreSQL instance |
| Authentication | Passport JWT, Argon2 | Implemented in API |
| PDF processing | `pdf-parse` | Implemented in API; demo-only web mode does not extract PDF contents |
| AI question generation | OpenAI API, optional | Implemented in API when `OPENAI_API_KEY` is set; fallback questions are available |
| Offline answers | IndexedDB | Implemented in web app |
| Charts | Chart.js | Implemented |
| Camera and tab monitoring | `getUserMedia`, Page Visibility API | Consent, camera availability, tab events, and threshold auto-submit implemented |
| Socket.IO live warnings | Socket.IO | Client dependency/config exists; server gateway is not implemented |
| BullMQ and Redis | BullMQ, Redis | Not wired into this prototype |
| AWS Rekognition / COCO-SSD | AWS, TensorFlow.js | Not implemented |
| Hosting | Vercel | Web prototype deployed; API can be a separate Vercel project |

## Demo mode

If the web app cannot reach the API, it falls back to browser-only demo data stored in local storage. The included teacher and student demo accounts can share an exam in the same browser. Demo mode uses representative questions and does not perform PDF extraction or call an AI service. It is suitable for demonstrating the UI flow, not for storing real student data.

## Project layout

```text
apps/
  web/     React + TypeScript Vite app
  api/     NestJS API and Vercel serverless entry point
docs/      Project and deployment documentation
```
