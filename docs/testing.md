# HackOrbit — Testing and Acceptance Plan

**Version:** 2.0 | Tests must validate the contracts in `design.md` and `api.md`.

## 1. Test strategy
- Unit tests: validators, normalization, deduplication, status calculation, roadmap validation and globe coordinate conversion.
- Integration tests: repositories, migrations, REST controllers, scheduler and job services.
- Contract tests: endpoint paths, DTOs, enums and response envelopes.
- Adapter tests: fixtures, rate limits, parsing and source failure isolation.
- AI evaluation: schema validity, source support, factuality and roadmap completeness.
- Frontend tests: filters, globe interactions, fallback, navigation and loading/error states.
- End-to-end tests: discovery-to-roadmap user journey.
- Security tests: auth, authorization, input validation, SSRF defenses and secret handling.

## 2. Critical functional tests

### Authentication
- [ ] Register with valid details.
- [ ] Reject duplicate email.
- [ ] Reject weak/invalid input according to policy.
- [ ] Login returns valid token.
- [ ] Protected route rejects missing/invalid token.
- [ ] USER cannot access ADMIN routes.

### Discovery and deduplication
- [ ] Adapter extracts valid fixture event.
- [ ] Invalid date/URL is rejected or flagged.
- [ ] Source URL and accessed timestamp are stored.
- [ ] Same external ID does not create duplicate.
- [ ] Same canonical event across sources is matched.
- [ ] Similar title with different organizer/date is not incorrectly merged.
- [ ] Uncertain match enters review queue.
- [ ] One failing source does not stop other adapters.

### Automatic updates
- [ ] Scheduler token is required.
- [ ] Repeated trigger with same idempotency key does not duplicate work.
- [ ] Deadline change writes event history.
- [ ] Prize/rule/location change is recorded.
- [ ] No-change scan does not create false history.
- [ ] Expired event status updates correctly.
- [ ] Transient failure retries with bounded backoff.
- [ ] Permanent access denial is not retried forever.
- [ ] UI refetch shows committed changes.

### 3D globe
- [ ] Verified coordinates create marker at correct location.
- [ ] Latitude/longitude are not reversed.
- [ ] Unverified coordinates do not appear as trusted markers.
- [ ] Online event appears in online collection.
- [ ] Unlocated event appears in unlocated collection.
- [ ] Filters match API result.
- [ ] Marker selects correct event ID.
- [ ] Preview opens correct event details.
- [ ] Clusters expand/select correctly.
- [ ] WebGL failure shows list fallback.
- [ ] Keyboard and reduced-motion behavior are usable.

### AI research
- [ ] Official source is prioritized.
- [ ] Exact official problem statement is preserved.
- [ ] Every factual claim has source IDs or is unverified.
- [ ] Unsupported claim is rejected/labelled.
- [ ] Conflicting sources produce `CONFLICTED`.
- [ ] Missing public information returns `NOT_PUBLIC`.
- [ ] Judge identity ambiguity is not silently resolved.
- [ ] Person research excludes private/sensitive details.
- [ ] Research paper title/authors/DOI are not fabricated.
- [ ] AI provider outage produces partial/failed job, not false success.
- [ ] Retrieved prompt injection is treated as untrusted data.

### A–Z roadmap
- [ ] Roadmap contains all 26 stages A–Z in order.
- [ ] Every stage has objective, steps, deliverables and acceptance criteria.
- [ ] Dependencies do not contain cycles.
- [ ] Estimates are compatible with available hours or clearly flag overrun.
- [ ] Official constraints are preserved.
- [ ] API references resolve to paths in `api.md`.
- [ ] Recommendations are labelled as recommendations.
- [ ] Not-applicable stages explain why.
- [ ] Regeneration does not silently overwrite user edits.

### Workspace and mentor
- [ ] Workspace belongs to authenticated user.
- [ ] Tasks are linked to roadmap stages.
- [ ] Status changes update progress.
- [ ] Mentor receives current stage/task context.
- [ ] Mentor references valid endpoints.
- [ ] Mentor does not claim a task is complete without user/system evidence.

## 3. API contract tests
For every endpoint in `api.md`:
- [ ] Correct HTTP method and path.
- [ ] Correct auth requirement.
- [ ] Request validation.
- [ ] Response envelope and DTO schema.
- [ ] Correct status code.
- [ ] Pagination/filter behavior.
- [ ] Error response format.
- [ ] No sensitive fields returned.

Important asynchronous endpoints must return `202` and a valid job/report identifier.

## 4. Data integrity tests
- [ ] Foreign keys prevent orphan records.
- [ ] Event source uniqueness works.
- [ ] UTC timestamps round-trip correctly.
- [ ] Change history stores old/new values and source URL.
- [ ] Claims link to report and sources.
- [ ] Roadmap stage order is unique per roadmap.
- [ ] Workspace tasks reference valid roadmap tasks.

## 5. Security tests
- [ ] No API keys in frontend bundle.
- [ ] No secrets in logs.
- [ ] Scheduler endpoint rejects wrong token.
- [ ] User cannot access another user's private workspace.
- [ ] Input validation prevents injection.
- [ ] URL fetcher blocks private/internal network targets and unsafe redirects.
- [ ] Rate limiting is applied to expensive endpoints.
- [ ] External content cannot override agent instructions.

## 6. Performance and resilience
- [ ] Paginated event list remains responsive with seeded large dataset.
- [ ] Globe clustering avoids rendering every marker as an individual high-detail object at world zoom.
- [ ] Source adapter concurrency is bounded.
- [ ] AI job timeout and retry are bounded.
- [ ] Database outage returns controlled error.
- [ ] Search/AI quota exhaustion preserves cached data and job state.
- [ ] Frontend has loading, empty, partial and error states.

## 7. End-to-end acceptance scenario
1. Trigger discovery from at least three permitted source adapters.
2. Confirm new events and provenance in database.
3. Run discovery again and confirm no duplicate.
4. Change fixture deadline and run refresh.
5. Confirm history record and updated event response.
6. Open globe and filter by country/mode.
7. Select marker and open event detail.
8. Trigger event research and retrieve report.
9. Open official problem statement and run analysis.
10. Generate roadmap and verify stages A–Z.
11. Create workspace, update a task and ask mentor a question.
12. Confirm mentor answer contains valid endpoint references.

## 8. Release gate
Do not call the MVP complete unless:
- Discovery, deduplication and update tests pass.
- Globe selection and fallback tests pass.
- Research evidence rules pass.
- All A–Z stages validate.
- Endpoint references are consistent.
- Authorization and secret-handling tests pass.
- Demo can run with a documented fallback.
