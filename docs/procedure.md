# HackOrbit — Development and Operational Procedure

**Version:** 2.0

## 1. Purpose
This document describes how to configure, run, schedule, troubleshoot and deploy HackOrbit. Use `task.md` for work order and `api.md` for exact endpoint contracts.

## 2. Repository
```text
hackorbit/
├── README.md
├── .env.example
├── docs/{design,api,task,procedure,knowledgebased,demo,testing}.md
├── frontend/
├── backend/
└── infra/
```

## 3. Environment
Create `.env.example` with names only; never commit real credentials.

Backend example:
```dotenv
SPRING_PROFILES_ACTIVE=local
SERVER_PORT=8080
DATABASE_URL=jdbc:postgresql://localhost:5432/hackorbit
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=change-me
JWT_SECRET=replace-with-long-random-secret
SCHEDULER_TOKEN=replace-with-long-random-secret
AI_PROVIDER=mock
AI_API_KEY=
SEARCH_PROVIDER=mock
SEARCH_API_KEY=
APP_PUBLIC_URL=http://localhost:5173
```
Frontend:
```dotenv
VITE_API_BASE_URL=http://localhost:8080/api/v1
```
AI/search secrets stay on the backend; never expose them through `VITE_` variables.

## 4. Local startup
1. Install supported Java LTS, Maven, Node.js LTS and PostgreSQL.
2. Create database `hackorbit`.
3. Configure local environment values.
4. Start Spring Boot; Flyway applies migrations.
5. Verify `GET http://localhost:8080/api/v1/health`.
6. Install frontend dependencies and start Vite.
7. Open the frontend and verify it can call `/api/v1/hackathons`.
8. Use mock AI/search adapters until real provider credentials are configured.
Keep actual commands synchronized with the checked-in Maven and package scripts.

## 5. Source onboarding
For each source:
1. Identify official API/feed or permitted public access method.
2. Review terms, robots policy, rate limits and attribution requirements.
3. Prefer official APIs/feeds.
4. Create a `sources` record.
5. Implement `HackathonSourceAdapter`.
6. Add fixture data and tests.
7. Normalize fields and preserve original URL/retrieval time.
8. Run a small bounded scan and compare extracted facts to source.
9. Enable scheduled scans only after validation.

Never bypass login, CAPTCHA, paywall, access control or rate limit. If automation is disallowed, use official integration, organizer submission or manual admin import.

## 6. Automatic update pipeline
UTC schedules:
- `0 */3 * * *` discovery.
- `0 */6 * * *` known-event refresh.
- `0 */12 * * *` deadline verification.
- `0 2 * * *` expiry processing.

Cron calls:
- `POST /api/v1/internal/scheduler/discovery`
- `POST /api/v1/internal/scheduler/refresh`
- `POST /api/v1/internal/scheduler/expiry`

For every trigger:
1. Validate `X-HackOrbit-Scheduler-Token`.
2. Create idempotent job and return `202`.
3. Worker claims the job.
4. Adapter fetches data within timeout/rate limit.
5. Normalize and validate fields.
6. Deduplicate.
7. Upsert event and source records.
8. Compare fields and write `event_change_history`.
9. Queue AI research only for new/materially changed events.
10. Mark job `COMPLETED`, `PARTIAL` or `FAILED`.
11. Invalidate caches; frontend polls/refetches.

A source failure must not stop other adapters. Retry transient failures with bounded exponential backoff; do not endlessly retry permanent access/terms failures.

## 7. AI research workflow
1. User calls `POST /api/v1/hackathons/{id}/research`.
2. Backend queues job and returns identifier.
3. Event agent reads official event page/rulebook first.
4. Extract official dates, rules, eligibility, prizes, judging and problem statements.
5. Organization agent researches official organizer and public company material.
6. Sponsor/collaborator agent verifies documented event roles.
7. People agent researches relevant public professional information.
8. Problem agent structures challenge requirements.
9. Paper agent finds relevant papers/docs.
10. Verification agent checks claim/source support and conflicts.
11. Persist report, claims and sources.
12. Frontend polls `GET /api/v1/research/jobs/{jobId}` and reads `GET /api/v1/research/{reportId}`.

If a provider quota is exhausted, preserve collected facts, mark research partial/queued and retry later. Never report success before the job completes.

## 8. A–Z roadmap workflow
1. User opens a problem statement.
2. Queue analysis using `POST /api/v1/problems/{id}/analyze`.
3. Retrieve analysis from `GET /api/v1/problems/{id}/analysis`.
4. Submit team/time/skills/stack/constraints to `POST /api/v1/problems/{id}/roadmaps`.
5. Roadmap agent creates stages A–Z.
6. Validator checks stage completeness, dependencies, time budget and endpoint references.
7. Store roadmap; frontend retrieves `GET /api/v1/roadmaps/{id}`.
8. Create workspace using `POST /api/v1/roadmaps/{id}/workspaces`.
9. Track tasks and request help through `/api/v1/workspaces/{id}/mentor/chat`.

Prioritize a working MVP within the available hours; label stretch goals.

## 9. Globe workflow
1. Frontend calls `GET /api/v1/explore/globe` with filters.
2. API separates verified physical events, online events and unlocated events.
3. Globe renders physical markers and clusters.
4. User selects marker; preview shows event.
5. User opens `/hackathons/{id}`.
6. Filter changes refetch globe data.
7. If WebGL fails, render accessible list fallback.

Verify coordinate order and projection with known test locations.

## 10. Deployment
1. Provision PostgreSQL.
2. Configure backend host and secrets.
3. Run Flyway migrations.
4. Deploy backend and verify health/database.
5. Deploy frontend with correct `VITE_API_BASE_URL`.
6. Restrict CORS to deployed frontend origin.
7. Configure scheduler secret and UTC cron jobs.
8. Trigger manual discovery and verify job/event records.
9. Verify globe response and browser rendering.
10. Configure logs, backups and uptime checks where provider supports them.

Check free-tier quotas, cold starts, sleep behavior, database pause/storage and execution limits at deployment time.

## 11. Troubleshooting
| Symptom | Check | Action |
|---|---|---|
| No events | Source health/parser/terms | Inspect fixture and source response |
| Duplicates | IDs/canonical URLs/normalization | Fix match logic; review uncertain matches |
| Wrong deadline | Timezone/source authority | Prefer official rulebook; store UTC |
| Wrong globe marker | Lat/lon order/projection | Verify coordinates and conversion |
| Blank globe | WebGL/texture/CORS | Use fallback and licensed local texture |
| Empty AI report | Provider quota/job logs | Mark partial and retry |
| Unsupported claim | Claim-source links | Remove or mark unverified |
| Cron not running | UTC schedule/token/provider logs | Manual admin trigger and repair |
| Stale UI | Query cache | Invalidate/refetch event and globe queries |
| Incomplete roadmap | Schema validator | Reject malformed output and retry |

## 12. Safeguards
Never log secrets. Use bounded concurrency, source-specific rate limits, outbound request protection against SSRF, source disable switches, AI/discovery kill switches and audit logs. Keep mock adapters and pre-generated demo data for offline demonstrations.
