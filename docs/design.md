# HackOrbit — System Design

**Version:** 2.0 | Canonical architecture and data model

## 1. Principles
- Modular monolith first; explicit package boundaries.
- PostgreSQL is the canonical application store.
- Discovery and AI tasks are asynchronous.
- All factual data has provenance.
- Source adapters isolate external platform formats.
- AI/search providers are replaceable behind interfaces.
- Globe is a visualization of query results, not a separate source of truth.
- Frontend consumes documented `/api/v1` endpoints only.

## 2. High-level architecture
```mermaid
flowchart TD
 U[User] --> FE[React + TypeScript]
 FE --> API[Spring Boot REST API]
 API --> DB[(PostgreSQL)]
 API --> AI[AI Orchestrator]
 API --> JOB[Job Service]
 CRON[Cloudflare Cron] --> SEC[Internal Scheduler API]
 SEC --> JOB
 JOB --> AD[Source Adapters]
 AD --> EXT[Permitted APIs / Feeds / Public Pages]
 AI --> SEARCH[Search and Research Providers]
 AI --> DB
 DB --> FE
```

## 3. Frontend routes
| Route | Purpose |
|---|---|
| `/` | Dashboard |
| `/discover` | Search/filter directory |
| `/explore` | Interactive 3D globe |
| `/hackathons/:id` | Event intelligence |
| `/organizations/:id` | Organization profile/research |
| `/people/:id` | Public professional profile |
| `/problems/:id` | Problem analysis |
| `/roadmaps/:id` | A–Z roadmap |
| `/workspaces/:id` | Project execution workspace |
| `/calendar` | Deadlines |
| `/saved` | Saved events |
| `/notifications` | User notifications |
| `/admin` | Sources, jobs and review queue |

Frontend feature modules: `discovery`, `globe`, `hackathons`, `intelligence`, `problems`, `roadmaps`, `workspaces`, `admin`, `shared/api`.

### 3.1 Globe behavior
- Use `three`, `@react-three/fiber` and a compatible camera/orbit-controls package.
- Use a legally usable Earth texture and retain license/attribution.
- Request `GET /api/v1/explore/globe`.
- Render only verified physical coordinates as geographic markers.
- Cluster markers at low zoom; expand on click/zoom.
- Marker selection opens preview; preview links to `/hackathons/{id}`.
- Online events and unlocated events are separate collections.
- Filters refetch the same endpoint with query parameters.
- Provide list fallback, keyboard selection, reduced-motion support and loading/empty/error states.
- Do not geocode online events to arbitrary coordinates or imply complete global coverage.

## 4. Backend packages
```text
com.hackorbit
├── auth
├── users
├── sources
├── discovery
├── hackathons
├── organizations
├── people
├── problems
├── research
├── papers
├── ai
├── roadmaps
├── workspaces
├── notifications
├── admin
├── scheduler
└── common
```
Each domain owns controllers, services, repositories, DTOs, entities and validators as needed. Cross-domain calls use service interfaces, not direct repository access.

## 5. Canonical database model
Use UUID primary keys, foreign keys, UTC timestamps, Flyway migrations and indexes for common filters.

- `users(id, name, email, password_hash, role, created_at, updated_at)`
- `sources(id, name, base_url, source_type, access_method, terms_url, enabled, rate_limit_policy, health_status, last_checked_at, last_success_at)`
- `hackathons(id, title, normalized_title, description, official_url, registration_url, event_status, registration_status, participation_mode, country_code, country_name, city, venue, latitude, longitude, coordinates_verified, registration_start, registration_deadline, event_start, event_end, prize_amount, prize_currency, eligibility_json, team_size_min, team_size_max, judging_criteria_json, last_verified_at, created_at, updated_at)`
- `event_sources(id, hackathon_id, source_id, source_url, external_event_id, first_seen_at, last_seen_at, extracted_at, source_confidence, is_official_source)`
- `organizations(id, name, normalized_name, website, description, industry, profile_status)`
- `hackathon_organizations(id, hackathon_id, organization_id, relationship_type, evidence_source_id)`
- `people(id, name, professional_title, biography, organization_name, public_profile_url)`
- `hackathon_people(id, hackathon_id, person_id, event_role, evidence_source_id)`
- `problem_statements(id, hackathon_id, title, official_description, normalized_description, category, track_name, source_url, verification_status, created_at, updated_at)`
- `research_reports(id, hackathon_id, problem_statement_id nullable, research_type, status, report_json, model_provider, started_at, completed_at, error_summary)`
- `research_sources(id, report_id, url, canonical_url, title, publisher, source_type, published_at, accessed_at, authority_level)`
- `research_claims(id, report_id, claim_text, claim_type, information_class, confidence, verification_status)`
- `claim_sources(id, claim_id, research_source_id, support_type)`
- `research_papers(id, title, authors_json, abstract, publication_date, doi, paper_url, publisher, relevance_explanation)`
- `roadmaps(id, user_id, problem_statement_id, title, status, inputs_json, roadmap_json, generated_at, updated_at)`
- `roadmap_stages(id, roadmap_id, stage_code, stage_title, stage_order, objective, deliverables_json, acceptance_criteria_json)`
- `roadmap_tasks(id, stage_id, title, description, task_order, status, estimated_minutes, dependency_ids_json, technical_notes, endpoint_refs_json)`
- `workspaces(id, user_id, roadmap_id, title, status, target_deadline, created_at)`
- `workspace_task_updates(id, workspace_id, roadmap_task_id, status, assignee, notes, updated_at)`
- `discovery_jobs(id, source_id nullable, job_type, status, idempotency_key, started_at, completed_at, records_found, records_created, records_updated, error_message, retry_count)`
- `research_jobs(id, hackathon_id, report_id nullable, job_type, status, started_at, completed_at, error_message)`
- `event_change_history(id, hackathon_id, field_name, old_value, new_value, source_url, changed_at)`
- `notifications(id, user_id, title, message, notification_type, read_at, created_at)`

Relationship types: `ORGANIZER`, `HOST`, `SPONSOR`, `COLLABORATOR`, `PARTNER`. Person roles: `JUDGE`, `JURY`, `MENTOR`, `SPEAKER`, `ORGANIZER`.

## 6. Shared enums
- `event_status`: `UPCOMING`, `ONGOING`, `COMPLETED`, `CANCELLED`, `POSTPONED`, `UNKNOWN`
- `registration_status`: `NOT_OPEN`, `OPEN`, `CLOSED`, `UNKNOWN`
- `participation_mode`: `ONLINE`, `IN_PERSON`, `HYBRID`, `UNKNOWN`
- `job_status`: `QUEUED`, `RUNNING`, `PARTIAL`, `COMPLETED`, `FAILED`, `CANCELLED`
- `verification_status`: `VERIFIED_OFFICIAL`, `VERIFIED_SECONDARY`, `UNVERIFIED`, `CONFLICTED`, `NOT_PUBLIC`
- `information_class`: `OFFICIAL_FACT`, `RESEARCHED_FACT`, `AI_RECOMMENDATION`
- `roadmap_status`: `GENERATING`, `READY`, `FAILED`, `ARCHIVED`
- `task_status`: `TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`, `SKIPPED`
- `user_role`: `USER`, `ADMIN`

## 7. Discovery pipeline
```mermaid
flowchart TD
 T[Scheduled trigger] --> J[Create idempotent job]
 J --> A[Run enabled adapters]
 A --> E[Extract raw records]
 E --> N[Normalize]
 N --> V[Validate + provenance]
 V --> D{Duplicate?}
 D -->|No| I[Insert]
 D -->|Confident match| U[Upsert]
 D -->|Uncertain| R[Review queue]
 I --> C[Detect changes]
 U --> C
 C --> Q[Queue research for new/material change]
 Q --> DB[(PostgreSQL)]
```

Adapter interface:
```java
public interface HackathonSourceAdapter {
    String sourceKey();
    SourceScanResult discover(SourceScanRequest request);
    Optional<RawHackathon> fetchDetails(String externalId);
}
```
Use exact external ID and canonical URL first for deduplication. Use normalized title + organizer + overlapping dates as a candidate. Similarity alone must not auto-merge uncertain events.

## 8. AI orchestration
Agents: `EVENT_RESEARCH`, `ORGANIZATION_INTELLIGENCE`, `PEOPLE_INTELLIGENCE`, `SPONSOR_COLLABORATOR`, `PROBLEM_ANALYSIS`, `PAPER_RESEARCH`, `ROADMAP_ARCHITECT`, `PROJECT_MENTOR`, `VERIFICATION`.

The orchestrator controls job state, provider selection, schema validation, source collection, retries, token/time limits and persistence. Agents cannot write arbitrary text into official fields.

## 9. A–Z roadmap contract
Every roadmap has exactly 26 ordered stage codes `A`–`Z`. Each stage contains objective, prerequisites, ordered instructions, deliverables, acceptance criteria, estimate, dependencies, endpoint references, risks and sources. If a stage is irrelevant, mark `NOT_APPLICABLE` and explain why.

## 10. Scheduling and live updates
UTC defaults:
- Discovery `0 */3 * * *`
- Refresh `0 */6 * * *`
- Deadline check `0 */12 * * *`
- Expiry `0 2 * * *`

Cron calls secured internal endpoints. Backend jobs are idempotent and observable. MVP frontend uses TanStack Query refetch-on-focus and 60-second polling for dashboard/globe; optional Realtime/SSE later. Invalidate relevant caches after committed updates.

## 11. Security and reliability
Hash passwords; protect internal routes; keep secrets server-side; validate/sanitize extracted data; treat web content as untrusted; prevent SSRF; rate-limit users and sources; use timeouts and bounded exponential backoff; audit admin actions; minimize personal data; never collect private personal details.
