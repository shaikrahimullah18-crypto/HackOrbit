# HackOrbit — Development Task Breakdown

**Version:** 2.0 | Check tasks only after acceptance criteria pass.

## Phase 0 — Repository and specification
- [x] Create repository/folder structure from README.
- [x] Add all eight docs and `.env.example`.
- [x] Add `.gitignore`; exclude secrets and local files.
- [x] Record selected AI/search/source providers and their quotas.
**Done:** clean clone has documented setup and no secrets.

## Phase 1 — Backend foundation
- [ ] Initialize Spring Boot/Maven.
- [ ] Configure PostgreSQL and Flyway.
- [ ] Add API response envelope and global errors.
- [ ] Add validation, logging and CORS.
- [ ] Add `GET /api/v1/health`.
- [ ] Implement JWT auth and `USER`/`ADMIN` roles.
**Done:** app starts, migrations run and health/auth tests pass.

## Phase 2 — Data model and event API
- [ ] Implement canonical entities from `design.md`.
- [ ] Add indexes, constraints and migrations.
- [ ] Implement DTOs, repositories and services.
- [ ] Implement event list/detail/search.
- [ ] Implement sources and change history.
- [ ] Implement saved events/preferences.
**Done:** seeded data works through exact `api.md` contracts.

## Phase 3 — Discovery adapters
- [ ] Define `HackathonSourceAdapter`.
- [ ] Build source registry and enable/disable controls.
- [ ] Integrate first permitted source.
- [ ] Integrate second permitted source.
- [ ] Integrate third permitted source.
- [ ] Add fixtures, timeouts and per-source rate limits.
- [ ] Normalize and validate extracted records.
- [ ] Persist source provenance.
- [ ] Implement deduplication and uncertain-match review.
**Done:** repeated scans create no duplicates and each event has source evidence.

## Phase 4 — Automatic updates
- [ ] Implement idempotent discovery jobs.
- [ ] Implement internal scheduler endpoints and secret auth.
- [ ] Configure Cron schedules: 3h discovery, 6h refresh, 12h deadline check, daily expiry.
- [ ] Compare fields and write change history.
- [ ] Detect cancelled/postponed/completed events with evidence.
- [ ] Add retry/backoff, source isolation and job stats.
- [ ] Trigger research only for new/materially changed records.
**Done:** scheduled scans update database and UI without manual entry.

## Phase 5 — Frontend directory
- [ ] Initialize React/TypeScript/Vite.
- [ ] Configure Tailwind, Router and TanStack Query.
- [ ] Build responsive layout and dashboard.
- [ ] Build event cards/detail page.
- [ ] Build search, filters and sorting.
- [ ] Build upcoming/recently updated views.
- [ ] Connect all UI to documented APIs.
**Done:** users can discover and inspect database-backed events.

## Phase 6 — 3D globe
- [ ] Add Three.js and React Three Fiber.
- [ ] Select licensed Earth texture and preserve attribution.
- [ ] Render globe with rotation/zoom.
- [ ] Convert verified lat/lon to marker positions.
- [ ] Add clusters and marker selection.
- [ ] Add event preview panel and detail navigation.
- [ ] Add country/date/mode/category/status filters.
- [ ] Add online and unlocated collections.
- [ ] Add list fallback, keyboard access and reduced-motion behavior.
**Done:** user can filter globe, select marker and open correct event.

## Phase 7 — AI research
- [ ] Define provider-neutral LLM and search interfaces.
- [ ] Define typed output schemas.
- [ ] Implement event/official source research.
- [ ] Implement organizer research.
- [ ] Implement sponsor/collaborator research.
- [ ] Implement public professional research for judges/mentors.
- [ ] Extract problem statements and judging criteria.
- [ ] Discover relevant papers and technical docs.
- [ ] Store claims, sources and claim-source links.
- [ ] Implement verification/conflict checks.
- [ ] Build research progress/report UI.
**Done:** evidence-backed report clearly separates facts and recommendations.

## Phase 8 — Problem analysis and A–Z roadmap
- [ ] Implement problem analysis.
- [ ] Preserve official wording.
- [ ] Extract requirements, constraints and judging criteria.
- [ ] Implement exact A–Z stage schema.
- [ ] Generate architecture, stack and data flow.
- [ ] Generate database schema and migrations.
- [ ] Generate API contracts and endpoint references.
- [ ] Generate UI, AI/ML and integration plans.
- [ ] Generate milestones, dependencies and team roles.
- [ ] Generate testing, security and deployment plans.
- [ ] Generate demo, pitch and submission checklists.
- [ ] Validate all 26 stages and endpoint references.
**Done:** each selected problem generates a complete, feasible roadmap.

## Phase 9 — Workspace and AI mentor
- [ ] Create workspace from roadmap.
- [ ] Create linked tasks and dependencies.
- [ ] Implement task statuses and progress.
- [ ] Implement mentor chat with current stage/task context.
- [ ] Include relevant endpoint refs and evidence in answers.
**Done:** user can execute roadmap and ask contextual questions.

## Phase 10 — Admin and notifications
- [ ] Build source health monitor.
- [ ] Build discovery/research job monitor.
- [ ] Build uncertain duplicate review queue.
- [ ] Notify saved-event users about deadline/material changes.
- [ ] Notify users about new matching events.
- [ ] Add admin audit log.
**Done:** admin can operate system and users receive useful updates.

## Phase 11 — Quality and deployment
- [ ] Complete tests in `testing.md`.
- [ ] Test desktop/mobile and WebGL fallback.
- [ ] Test AI quota and provider outage.
- [ ] Test source outage and retry.
- [ ] Verify citations, URLs and timestamps.
- [ ] Deploy database, backend and frontend.
- [ ] Configure scheduler secrets and UTC schedules.
- [ ] Prepare demo fixtures and backup recording.
**Done:** critical user journey works in deployed environment.

## Hackathon MVP priority
1. Three permitted source types + event storage.
2. Deduplication and scheduled refresh.
3. Searchable directory.
4. Working 3D globe.
5. Official event detail and citations.
6. AI event/problem analysis.
7. A–Z roadmap.
8. Workspace and mentor.
9. Advanced notifications and deeper entity research.

Do not sacrifice evidence quality or API consistency for decorative features.
