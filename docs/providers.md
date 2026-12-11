# HackOrbit — Selected Providers & Quota Registry

**Version:** 1.0 | **Phase:** Phase 0 Baseline

This document records the provider-neutral integrations, permitted discovery source types, and free-tier quota guardrails for **HackOrbit** (see `README.md`, `design.md`, and `procedure.md`).

> **Rule:** Never commit API keys here. Configure keys via server-side environment variables only (`.env.example`). Verify current free-tier quotas on each provider's dashboard before enabling live adapters in production.

---

## 1. AI / LLM Providers (`AI_PROVIDER`)

HackOrbit isolates all LLM calls behind a provider-neutral adapter interface so models can be swapped without changing domain services.

| Adapter Key | Role | Environment | Free-Tier / Quota Notes | Guardrails |
|---|---|---|---|---|
| `mock` *(default)* | Deterministic offline/test AI responses | `local`, `test` | Unlimited local fixtures | Used for unit/contract tests and offline demo fallback |
| `gemini` *(planned live)* | Event research, problem analysis, A–Z roadmap, mentor | `staging`, `prod` | Free tier subject to RPM/TPM/RPD limits per Google AI Studio console | Bounded retries, token budget cap, partial-save on quota exhaustion (`429`) |
| `openai-compatible` *(optional fallback)* | Drop-in fallback LLM endpoint | `staging`, `prod` | Depends on configured provider tier | Timeout + circuit breaker; returns `AI_PROVIDER_UNAVAILABLE` (`503`) on outage |

---

## 2. Web Search & Research Retrieval (`SEARCH_PROVIDER`)

| Adapter Key | Role | Environment | Free-Tier / Quota Notes | Guardrails |
|---|---|---|---|---|
| `mock` *(default)* | Deterministic fixture search results | `local`, `test` | Unlimited local fixtures | Preserves `accessedAt` and mock source provenance |
| `tavily` / `brave` / `serper` *(selectable live)* | Organizer, sponsor, judge, and technical doc retrieval | `staging`, `prod` | Monthly/daily free query credits (verify in provider dashboard) | Cache results in `research_sources`; rate-limit per user/job; block SSRF on retrieved URLs |
| Academic APIs *(planned)* | Crossref / OpenAlex / arXiv metadata for `PAPER_RESEARCH` | `staging`, `prod` | Public polite-pool rate limits (include contact User-Agent / respect `Retry-After`) | Never fabricate titles, authors, or DOIs; store canonical DOI/URL |

---

## 3. Permitted Hackathon Discovery Sources (`HackathonSourceAdapter`)

MVP requires **at least three permitted source types** with `robots.txt`/ToS compliance, per-source rate limits, and source failure isolation.

| # | Source Type | Access Method | Example Platforms / Candidates | Rate Limit & Compliance Policy |
|---|---|---|---|---|
| 1 | `PUBLIC_API` | Permitted public JSON/REST API | Public hackathon platform APIs (e.g., Kaggle competitions API, Devpost/DoraHacks/GitHub public event feeds where permitted) | Respect API key/unauthenticated RPM; no login/CAPTCHA bypass |
| 2 | `RSS_FEED` | Official RSS / Atom / iCal feeds | MLH public event feeds, university/community tech calendars | ETag/`If-Modified-Since` caching; max 1 scan per 3h schedule |
| 3 | `PUBLIC_PAGE` / `MANUAL_IMPORT` | Permitted public HTML metadata (JSON-LD/Schema.org) & admin structured import | Official college/company hackathon pages, curated JSON fixtures | Check `robots.txt`, SSRF blocklist (no private/loopback IPs), store canonical URL & `accessedAt` |

---

## 4. Infrastructure & Hosting Quotas (Free-Tier First)

| Component | Planned Option | Known Free-Tier Constraints to Monitor |
|---|---|---|
| Database | Local PostgreSQL / Supabase PostgreSQL | Storage cap, connection limits, inactivity pause on free tier |
| Backend Host | Render / Railway / Fly.io (or local Docker) | Cold starts, sleep behavior, monthly compute hours |
| Frontend Host | Vercel / Netlify / Cloudflare Pages | Bandwidth & build minute limits |
| Scheduler | Cloudflare Workers Cron (UTC) | Cron trigger count & worker CPU ms limit; hits `/api/v1/internal/scheduler/*` |
| 3D Globe Texture | Licensed local Earth texture (e.g., Natural Earth / NASA public domain) | Stored locally in `frontend/public/` with attribution; avoids external CORS/rate-limit failures |
