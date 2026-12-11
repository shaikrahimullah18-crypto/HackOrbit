# HackOrbit — Global Hackathon Intelligence & Execution Platform

**Version:** 2.0 | **Status:** Hackathon project specification | **Project name:** HackOrbit

## 1. Vision
HackOrbit discovers hackathons worldwide—including college, community, company, regional and online events—then researches each event and helps participants turn its problem statements into buildable projects.

The product has four connected pillars:
1. **Discover:** automatically find and refresh hackathons from permitted public sources.
2. **Explore:** browse events through an interactive 3D globe, filters, clusters and event previews.
3. **Understand:** investigate official event information, organizers, sponsors, collaborators, judges, mentors, judging criteria, problem statements and relevant research.
4. **Build:** generate an A–Z project roadmap and provide a contextual AI mentor and progress workspace.

HackOrbit is not simply a hackathon directory. Its core value is **Discovery + Intelligence + Execution**.

## 2. Non-negotiable rules
- Official organizer/rulebook information is the authority for event requirements.
- Preserve the exact official problem statement separately from AI interpretation.
- Distinguish `OFFICIAL_FACT`, `RESEARCHED_FACT` and `AI_RECOMMENDATION`.
- Every factual AI claim must link to evidence or be marked `UNVERIFIED`.
- Never invent dates, deadlines, prizes, judges, sponsors, papers, URLs or eligibility.
- If information is unavailable, return `NOT_PUBLIC`.
- Store timestamps in UTC and show local time in the UI.
- Deduplicate events and make scheduled jobs idempotent.
- Respect source terms, robots rules, API quotas, rate limits, access controls and copyright.
- Do not bypass logins, CAPTCHAs, paywalls or other restrictions.
- All long-running discovery/research/generation work is asynchronous.
- Frontend features must use the exact endpoint contracts in `api.md`.

## 3. Feature scope

### 3.1 Global discovery and automatic updates
Sources may include Unstop, Devfolio, Devpost, MLH, HackerEarth, Hack2skill, Kaggle competitions, DoraHacks, university/college websites, company innovation pages, community event calendars and official announcements. Integrate only through permitted APIs, feeds, search results, public pages or authorized imports.

The system must:
- Discover new events, including small/local events where discoverable.
- Normalize title, dates, eligibility, format, location, team size, prizes and URLs.
- Store all source URLs and retrieval timestamps.
- Detect cross-platform duplicates.
- Recheck event pages and detect material changes.
- Track deadline, date, location, prize, rule, sponsor, judge and problem-statement changes.
- Mark completed, cancelled and postponed events where evidence supports it.
- Expose source health, last successful scan and job history.

Default schedules (configurable, UTC):
| Job | Frequency |
|---|---|
| Discover new events | Every 3 hours |
| Refresh known events | Every 6 hours |
| Recheck deadlines | Every 12 hours |
| Expiry/status processing | Daily at 02:00 |
| Deep AI research | New event or material change |

### 3.2 Interactive 3D global exploration
Use React Three Fiber/Three.js to render a rotatable, zoomable Earth.
- Show verified physical event coordinates as markers.
- Cluster dense marker groups.
- Filters: country/region, date, category, online/hybrid/in-person, skill, eligibility, prize and registration status.
- Selecting a marker opens an event preview; the preview links to the event detail page.
- Online and unlocated events appear in separate lists/collections, never at fabricated coordinates.
- Provide a list fallback for WebGL failure, accessibility and low-power devices.
- Globe data is supplied by `GET /api/v1/explore/globe`.

### 3.3 Event intelligence
Research:
- Official event description, deadlines, eligibility, rules, team limits, prizes, submission requirements and judging criteria.
- Organizer identity, website, products, public initiatives and relevant technology.
- Sponsors, collaborators and documented roles.
- Judges, jury, mentors and speakers using relevant public professional sources only.
- Official tracks/problem statements.
- Related research papers, standards, open-source work and current technical documentation.

### 3.4 A–Z project roadmaps
Generate exactly 26 ordered stages for each selected problem statement:
A Analyze challenge; B Define users/problem; C Research existing work; D Assumptions/risks; E Compare approaches; F Scope MVP; G Requirements; H Architecture; I Stack; J Database; K APIs; L UI/UX; M AI/ML; N Integrations; O Milestones; P Team roles; Q Implementation; R Testing; S Security/privacy; T Deployment; U Monitoring; V Demo; W Pitch; X Submission; Y Future improvements; Z Final quality gate.

Each stage includes objective, prerequisites, ordered steps, deliverables, acceptance criteria, estimate, dependencies, endpoint references, risks and sources. Adapt to team size, available hours, skill level and official constraints. Mark genuinely irrelevant stages `NOT_APPLICABLE` with a reason; never silently omit them.

## 4. Roles
- `USER`: discover, save events, generate roadmaps and manage workspaces.
- `ADMIN`: configure sources, inspect jobs, resolve uncertain duplicates and moderate content.
- `SYSTEM`: internal scheduler/worker identity, not a human login.

## 5. Preferred technology stack
| Layer | Technology |
|---|---|
| Frontend | React + TypeScript + Vite |
| UI | Tailwind CSS |
| 3D globe | Three.js + React Three Fiber |
| Client data | TanStack Query |
| Backend | Java + Spring Boot |
| Database | PostgreSQL / Supabase PostgreSQL |
| Migrations | Flyway |
| Auth | Spring Security + JWT |
| Scheduler | Cloudflare Workers Cron or equivalent |
| AI | Provider-neutral LLM adapter |
| Search | Provider-neutral web search/retrieval adapter |
| Semantic retrieval | pgvector, optional |
| Hosting | Free-tier-first providers, subject to quotas |

Use a modular monolith for the hackathon; avoid premature microservices.

## 6. Repository layout
```text
hackorbit/
├── README.md
├── .env.example
├── .gitignore
├── docs/
│   ├── design.md
│   ├── api.md
│   ├── task.md
│   ├── procedure.md
│   ├── knowledgebased.md
│   ├── providers.md
│   ├── demo.md
│   └── testing.md
├── frontend/
├── backend/
└── infra/
```

## 7. Free-tier reality
A free-tier prototype is possible, but not unlimited. AI/search quotas, database storage, hosting sleep/cold starts, scheduled executions, geocoding, map textures and bandwidth may have limits or change. Some event sites prohibit automated scraping or have no public API. Search engines may miss private or poorly indexed events. Use adapters, caching, rate limits, retries, manual event submission and a visible coverage/last-checked indicator. Do not promise every hackathon on Earth.

## 8. Definition of done
MVP is demonstrable when it:
1. Imports/discovers events from at least three permitted source types.
2. Stores provenance and avoids duplicates.
3. Runs scheduled refresh and records field changes.
4. Displays a working 3D globe with filters and event selection.
5. Displays event details with official links and verification status.
6. Produces source-backed event/problem research.
7. Generates all 26 A–Z roadmap stages.
8. Creates a workspace with task tracking and contextual AI help.
9. Passes critical tests in `testing.md`.

See all companion files for implementation contracts.
