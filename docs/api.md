# HackOrbit — REST API Contract

**Version:** 2.0 | **Base path:** `/api/v1`

This is the canonical API contract. Frontend, backend, agents and tests must use these exact paths. Update this file before changing an endpoint.

## 1. Conventions
- JSON bodies; UUID identifiers; UTC ISO-8601 timestamps.
- Protected routes use `Authorization: Bearer <JWT>`.
- Admin routes require `ADMIN`.
- Internal scheduler routes use `X-HackOrbit-Scheduler-Token`.
- Long-running tasks return `202 Accepted` with job/report ID.
- Pagination: `page` (0-based), `size`, optional `sort`.

Success:
```json
{"success":true,"message":"OK","data":{},"timestamp":"2026-12-11T10:00:00Z"}
```
Error:
```json
{"success":false,"message":"Invalid request","errorCode":"VALIDATION_ERROR","details":[],"timestamp":"2026-12-11T10:00:00Z"}
```

## 2. Health and authentication
| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Liveness/readiness |
| POST | `/auth/register` | Public | Register |
| POST | `/auth/login` | Public | Login |
| POST | `/auth/refresh` | Refresh token | Refresh |
| GET | `/auth/me` | User | Current user |

Register: `{"name":"A User","email":"a@example.com","password":"strong-password"}`
Login: `{"email":"a@example.com","password":"strong-password"}`

## 3. Events, globe and filters
| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/hackathons` | Public | Filtered event list |
| GET | `/hackathons/{id}` | Public | Event details |
| GET | `/hackathons/{id}/sources` | Public | Provenance |
| GET | `/hackathons/{id}/history` | Public | Change history |
| GET | `/hackathons/{id}/organizations` | Public | Organizer/sponsor/partner links |
| GET | `/hackathons/{id}/people` | Public | Judges/mentors |
| GET | `/hackathons/{id}/problems` | Public | Official challenges |
| GET | `/hackathons/upcoming` | Public | Upcoming events |
| GET | `/hackathons/recently-updated` | Public | Changed events |
| GET | `/explore/globe` | Public | Globe marker data |
| GET | `/explore/filters` | Public | Filter facets |

`GET /hackathons` parameters: `q,country,region,mode,category,skill,registrationStatus,eventStatus,from,to,minPrize,maxPrize,sourceId,page,size,sort`.

Globe response:
```json
{
  "physicalEvents":[
    {"eventId":"uuid","title":"Campus Hack","latitude":16.5062,"longitude":80.648,"mode":"IN_PERSON","countryCode":"IN","eventStatus":"UPCOMING","registrationStatus":"OPEN","category":"AI"}
  ],
  "onlineEvents":[{"eventId":"uuid","title":"Global Online Challenge","mode":"ONLINE","eventStatus":"UPCOMING"}],
  "unlocatedEvents":[{"eventId":"uuid","title":"Event with unknown venue","mode":"HYBRID"}],
  "resultCount":3,
  "filtersApplied":{"country":null,"mode":null}
}
```
Only verified physical coordinates appear as globe markers. Never assign fake coordinates to online or unlocated events.

Event summary fields: `id,title,description,officialUrl,registrationUrl,eventStatus,registrationStatus,participationMode,countryCode,countryName,city,latitude,longitude,coordinatesVerified,registrationDeadline,eventStart,eventEnd,lastVerifiedAt,verificationStatus`.

## 4. User preferences and saved events
| Method | Path | Access |
|---|---|---|
| GET | `/users/me` | User |
| PATCH | `/users/me` | User |
| GET | `/users/me/preferences` | User |
| PATCH | `/users/me/preferences` | User |
| GET | `/users/me/saved-hackathons` | User |
| POST | `/users/me/saved-hackathons/{hackathonId}` | User |
| DELETE | `/users/me/saved-hackathons/{hackathonId}` | User |

## 5. Sources and discovery
| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/sources` | Public | Enabled source directory |
| GET | `/sources/{id}` | Admin | Source config |
| POST | `/sources` | Admin | Add source |
| PATCH | `/sources/{id}` | Admin | Update source |
| PATCH | `/sources/{id}/enabled` | Admin | Enable/disable |
| GET | `/sources/{id}/health` | Admin | Health |
| POST | `/admin/discovery/run` | Admin | Manual discovery |
| GET | `/admin/discovery/jobs` | Admin | Job list |
| GET | `/admin/discovery/jobs/{id}` | Admin | Job detail |
| POST | `/admin/discovery/jobs/{id}/retry` | Admin | Retry |
| GET | `/admin/discovery/stats` | Admin | Stats |
| POST | `/internal/scheduler/discovery` | Internal | Scheduled discovery |
| POST | `/internal/scheduler/refresh` | Internal | Event refresh |
| POST | `/internal/scheduler/expiry` | Internal | Expiry processing |

Trigger body: `{"sourceIds":[],"force":false}`. Empty source IDs means all enabled sources. Response: `{"jobId":"uuid","status":"QUEUED","jobType":"DISCOVERY"}`.

## 6. Research and intelligence
| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/hackathons/{id}/research` | User | Queue event research |
| GET | `/hackathons/{id}/research` | Public | Reports |
| GET | `/research/{reportId}` | Public | Report |
| POST | `/research/{reportId}/retry` | User | Retry |
| GET | `/hackathons/{id}/intelligence` | Public | Combined intelligence |
| GET | `/organizations/{id}` | Public | Organization |
| GET | `/organizations/{id}/research` | Public | Organization report |
| GET | `/people/{id}` | Public | Public professional profile |
| GET | `/people/{id}/research` | Public | People research |
| GET | `/research/jobs/{jobId}` | Owner/Admin | Job status |

Research request:
```json
{
 "areas":["OFFICIAL_EVENT","ORGANIZER","SPONSORS","COLLABORATORS","JUDGES","MENTORS","JUDGING_CRITERIA","PROBLEM_STATEMENTS","RELATED_RESEARCH"],
 "depth":"DEEP"
}
```
Report shape:
```json
{
 "id":"uuid","hackathonId":"uuid","status":"PARTIAL",
 "sections":{"officialEvent":{},"organizer":{},"sponsors":[],"collaborators":[],"judges":[],"mentors":[],"judgingCriteria":[],"problemStatements":[],"relatedResearch":[]},
 "claims":[{"claim":"Hosted by Example University","informationClass":"OFFICIAL_FACT","verificationStatus":"VERIFIED_OFFICIAL","confidence":0.98,"sourceIds":["uuid"]}],
 "sources":[{"id":"uuid","title":"Official event page","url":"https://organizer.example/event","sourceType":"OFFICIAL","accessedAt":"2026-12-11T10:00:00Z"}]
}
```

## 7. Problem analysis and papers
| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/problems/{id}` | Public | Problem detail |
| POST | `/problems/{id}/analyze` | User | Queue analysis |
| GET | `/problems/{id}/analysis` | Public | Analysis |
| POST | `/problems/{id}/papers/discover` | User | Queue paper discovery |
| GET | `/problems/{id}/papers` | Public | Related papers |

Analysis includes problem interpretation, target users, official requirements, constraints, judging criteria, assumptions, technical domains, risks and cited sources.

## 8. A–Z roadmap
| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/problems/{id}/roadmaps` | User | Generate roadmap |
| GET | `/roadmaps/{id}` | Owner/Admin | Retrieve |
| PATCH | `/roadmaps/{id}` | Owner | Update |
| POST | `/roadmaps/{id}/regenerate` | Owner | Regenerate |
| GET | `/users/me/roadmaps` | User | List own |

Request:
```json
{
 "teamSize":3,"availableHours":24,"skillLevel":"INTERMEDIATE",
 "preferredStack":["Java","Spring Boot","React","PostgreSQL"],
 "constraints":["Must have a working demo"],"includeCodeGuidance":true
}
```
Response: `{"roadmapId":"uuid","status":"QUEUED","jobId":"uuid"}`.

Roadmap retrieval returns `stages` ordered A–Z. Each stage: `code,title,objective,prerequisites,instructions,deliverables,acceptanceCriteria,estimatedMinutes,dependencies,endpointRefs,risks,sources`.

## 9. Workspace and mentor
| Method | Path | Access |
|---|---|---|
| POST | `/roadmaps/{id}/workspaces` | User |
| GET | `/workspaces/{id}` | Owner |
| GET | `/users/me/workspaces` | User |
| GET | `/workspaces/{id}/tasks` | Owner |
| POST | `/workspaces/{id}/tasks` | Owner |
| PATCH | `/workspaces/{id}/tasks/{taskId}` | Owner |
| GET | `/workspaces/{id}/progress` | Owner |
| POST | `/workspaces/{id}/mentor/chat` | Owner |

Mentor request:
```json
{"message":"Explain Spring Boot authentication implementation","currentStageCode":"Q","taskId":"uuid"}
```
Response:
```json
{"answer":"Step-by-step guidance","nextActions":[{"title":"Create AuthService","taskId":"uuid"}],"codeExamples":[],"endpointRefs":["POST /api/v1/auth/login"],"sources":[]}
```

## 10. Notifications and admin
| Method | Path | Access |
|---|---|---|
| GET | `/notifications` | User |
| PATCH | `/notifications/{id}/read` | Owner |
| GET | `/admin/dashboard` | Admin |
| GET | `/admin/review-queue` | Admin |
| POST | `/admin/review-queue/{id}/approve` | Admin |
| POST | `/admin/review-queue/{id}/reject` | Admin |
| GET | `/admin/research/jobs` | Admin |

## 11. UI-to-endpoint mapping
| UI feature | Endpoint |
|---|---|
| Dashboard/search | `GET /hackathons` |
| 3D globe | `GET /explore/globe` |
| Globe filter options | `GET /explore/filters` |
| Marker detail | `GET /hackathons/{id}` |
| Event source panel | `GET /hackathons/{id}/sources` |
| Intelligence report | `GET /hackathons/{id}/intelligence` |
| Research action | `POST /hackathons/{id}/research` |
| Research progress | `GET /research/jobs/{jobId}` |
| Problem analysis | `POST /problems/{id}/analyze` |
| Related papers | `GET /problems/{id}/papers` |
| Generate roadmap | `POST /problems/{id}/roadmaps` |
| Roadmap view | `GET /roadmaps/{id}` |
| Workspace tasks | `GET /workspaces/{id}/tasks` |
| AI mentor | `POST /workspaces/{id}/mentor/chat` |
| Admin discovery | `/admin/discovery/*` |

## 12. Error codes
`VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `SOURCE_UNAVAILABLE`, `AI_PROVIDER_UNAVAILABLE`, `JOB_ALREADY_RUNNING`, `INTERNAL_ERROR`.

Use 202 for queued work, 404 missing resources, 409 conflicts, 429 rate limits and 503 temporary dependency failures. Never return JPA entities directly.
