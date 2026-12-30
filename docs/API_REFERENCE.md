# API reference

The NestJS API uses the `/api` prefix. Except for `/api/auth/login` and `/api/auth/register`, routes require an `Authorization: Bearer <JWT>` header. Teacher-only operations check the signed-in user's role and exam ownership.

## Authentication

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account. Body: `{ "name", "email", "password", "role?" }`; password must have at least 8 characters. |
| `POST` | `/api/auth/login` | Sign in. Body: `{ "email", "password" }`. Returns `{ "accessToken", "user" }`. |
| `GET` | `/api/auth/me` | Return the JWT user's identity and role. |

## Exams

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/exams` | Teacher/student | Teachers get their exams; students get published exams. Correct answers are omitted. |
| `POST` | `/api/exams` | Teacher | Create a draft. Accepts `title`, `subject`, `durationMinutes`, `tabLimit`, `sourceText`, and optional `questions`. |
| `PUT` | `/api/exams/:id` | Owning teacher | Update draft fields and question set. |
| `POST` | `/api/exams/:id/material` | Owning teacher | Multipart form upload with a `file` PDF field (maximum 10 MB), or a text `text` field. Extracts/records source text. |
| `POST` | `/api/exams/:id/generate` | Owning teacher | Generate a five-question draft from stored source material. Uses OpenAI if `OPENAI_API_KEY` is set; otherwise uses the local fallback. |
| `POST` | `/api/exams/:id/publish` | Owning teacher | Publish a question set after review. Requires at least one question. |
| `POST` | `/api/exams/:id/start` | Student | Start or resume an in-progress attempt for a published exam. |
| `PUT` | `/api/exams/attempts/:attemptId/answers` | Attempt owner | Save `{ "answers": { "questionId": optionIndex }, "tabSwitches?": number }`. |
| `POST` | `/api/exams/attempts/:attemptId/submit` | Attempt owner | Submit answers and return score/total. Server calculates score against the answer key. |
| `GET` | `/api/exams/results` | Teacher/student | Return submissions visible to the current role. |
| `GET` | `/api/exams/stats` | Teacher | Return exam, publication, submission, and average-score counts. |

## Question object

```json
{
  "id": "question-id",
  "prompt": "Question text",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "answerIndex": 0,
  "explanation": "Why the answer is correct"
}
```

The student-facing exam response omits `answerIndex` and `explanation`. The server retains the answer key for scoring.

## Local development response behavior

Errors use NestJS HTTP status codes and JSON messages. Validation and authorization are performed by the API. CORS is controlled by `WEB_ORIGIN`; set it to the web app origin(s) when deploying.
