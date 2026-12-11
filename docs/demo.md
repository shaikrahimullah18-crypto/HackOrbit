# HackOrbit — Hackathon Demo Script

**Version:** 2.0 | **Target duration:** 5–7 minutes

## 1. Demo objective
Show one connected journey: **discover an event → explore the globe → investigate the event → analyze its problem → generate an A–Z roadmap → execute tasks with the AI mentor.**

## 2. Preparation
- Seed several real, source-linked events or clearly label synthetic fixtures.
- Include India physical, international physical and online events.
- Only use verified coordinates for physical events.
- Prepare official rulebook/problem statement and research sources.
- Pre-generate a roadmap as fallback.
- Record a short backup demo in case external APIs/AI/WebGL fail.
- Never present synthetic records as real events.

## 3. Demo sequence

### Scene 1 — Problem and vision (30 sec)
"Hackathons are scattered across platforms, college websites and company announcements. Finding one is only the first challenge. Participants also need to understand the organizer, judges, problem and how to build a solution. HackOrbit connects discovery, intelligence and execution."

Show dashboard and recently updated events.

### Scene 2 — Interactive 3D globe (60 sec)
1. Open `/explore`.
2. Rotate and zoom Earth.
3. Show clusters.
4. Filter to India.
5. Filter online events.
6. Select physical event marker.
7. Open preview and event details.

Explain that online/unlocated events are separate and are never assigned fake map positions.

### Scene 3 — Automatic updates (60 sec)
1. Open admin job monitor.
2. Show source health and last scan.
3. Trigger manual discovery.
4. Show queued/running/completed state.
5. Show created/updated counts.
6. Open event change history.

Explain scheduled scans, deduplication and field-level change tracking. Only claim a live run if job logs prove it.

### Scene 4 — Event intelligence (60–90 sec)
Show official event facts, organizer, sponsors, collaborators, judges, mentors, official challenge, judging criteria, citations and last-checked timestamps.

Explain the distinction between official facts, independent research and AI recommendations.

### Scene 5 — Problem analysis (45 sec)
Show problem interpretation, target users, requirements, constraints, evaluation criteria and relevant papers. Point out that official wording remains unchanged.

### Scene 6 — A–Z roadmap (90 sec)
Generate/open a roadmap. Show all 26 stages. Open H (architecture), J (database), K (API), Q (implementation), R (testing), T (deployment), V (demo) and W (pitch). Show dependencies, deliverables, acceptance criteria, estimates and endpoint references.

### Scene 7 — Workspace and mentor (45 sec)
Open workspace, update a task and show progress. Ask: "How do I implement the authentication API in Spring Boot?" Show practical steps and the exact `POST /api/v1/auth/login` reference.

### Scene 8 — Close (20 sec)
"HackOrbit does not stop at showing where hackathons are. It helps participants understand the opportunity and move from a challenge to a buildable, testable and presentable solution."

## 4. Suggested fixture IDs
- `DEMO-IN-001`: India physical event, verified venue coordinates.
- `DEMO-GL-002`: international physical event, verified coordinates.
- `DEMO-ON-003`: online event, no coordinates.
- `DEMO-COL-004`: college event, synthetic only if clearly labelled.

## 5. Backup plan
- AI unavailable: show a previously generated report labelled cached demo output.
- Source blocked: show fixture data and source health failure.
- WebGL unavailable: show accessible list fallback.
- Network unstable: play recording.
- Roadmap generation slow: open a pre-generated roadmap and job record.

## 6. Judging points
Multi-source discovery, automatic updates, provenance, deduplication, 3D exploration, organization/judge intelligence, evidence-backed problem analysis, A–Z roadmaps, endpoint-linked implementation, practical architecture and honest failure handling.
