# UniPulse (`unipulse-aws`)

**Real-time campus pulse platform for the University of Ilorin (Unilorin)** that tracks lecture hall and lab availability alongside utility and facility faults—turning scattered campus updates into live, actionable visibility.

---

## Core Problems Solved

1. **Unverified Venue & Facility Status:** Students and lecturers waste time walking to lecture halls or labs only to find classes relocated, venues locked, or equipment unavailable, with no single live board showing real-time status.
2. **Fragmented Utility & Infrastructure Fault Reporting:** Power outages, water supply issues, Wi-Fi drops, or broken fittings across hostels, faculties, and labs get scattered across chats and word-of-mouth instead of being logged cleanly in one place.
3. **Lack of Visibility & Resolution Tracking:** Once an issue is reported, students and coordinators rarely see whether it has been acknowledged, assigned, or resolved—making accountability and follow-up slow.

---

## Core Capabilities

- **Live Venue & Space Status:** Shows whether lecture halls, labs, and campus spaces are `Available`, `In Session`, or under maintenance/fault so students and lecturers don't walk to closed or occupied rooms.
- **Centralized Fault & Utility Reporting:** One place for students, class reps, and staff to log `Power`, `Water`, `Wi-Fi`, `Lab`, or `Lecture Hall` issues with location details, notes, and optional photo proof.
- **Transparent Resolution Tracking:** Tracks issues from `Fault Reported` → `In Progress` → `Resolved` instead of letting reports disappear into group chats.
- **Cloud-Backed & Resilient:** Designed for AWS (`Amplify`, `API Gateway` + `Lambda`, `DynamoDB`, `S3`, `Cognito`) with a clean **Demo Mode** fallback when `VITE_API_BASE_URL` is unset or unreachable.

---

## Who It Serves

- **Students & Class Reps:** Check venue status before moving across campus and report issues quickly when they spot them.
- **Lecturers & Coordinators:** See real-time room availability and status changes.
- **Campus Operations / Maintenance Teams:** View incoming campus issues by category and status, prioritize responses, and update resolution progress.

---

## Tech Stack

- **Frontend:** Vue 3 + TypeScript + Vite + Vue Router
- **API Layer:** Native `fetch` in `src/services/api.ts` using `import.meta.env.VITE_API_BASE_URL` with automatic fallback to `src/data/mockUnilorinData.ts`
- **AWS Cloud Architecture:**
  - **AWS Amplify:** Frontend hosting & CI/CD from GitHub
  - **Amazon API Gateway + AWS Lambda:** REST API (`GET /venues`, `POST /reports`, `PATCH /reports/:id`)
  - **Amazon DynamoDB:** Venue and fault/status report persistence
  - **Amazon S3:** Optional fault photo uploads
  - **Amazon Cognito:** Authentication and role-based access (students, coordinators, maintenance teams)

---

## REST API Contract (Frontend ↔ AWS Backend)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/venues` | Returns an array (or `{ items: [...] }`) of tracked venues and fault reports |
| `POST` | `/reports` | Creates a new venue status update or fault report |
| `PATCH` | `/reports/:id` | Updates the status (e.g., `In Progress`, `Resolved`, `Available`) and optional note |

### Payload Shape (`CampusItem`)

```json
{
  "id": "unilorin-lt1",
  "locationName": "LT 1 (Faculty of CIS)",
  "zone": "Faculty of CIS",
  "category": "Lecture Hall",
  "status": "Available",
  "note": "Cleared after morning CSC 301 lecture; projector functional.",
  "reportedBy": "Class Rep (300L CS)",
  "photoUrl": "",
  "updatedAt": "2026-12-03T16:40:00.000Z"
}
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (optional — leave VITE_API_BASE_URL blank for Demo Mode)
cp .env.example .env

# 3. Start Vite dev server
npm run dev

# 4. Type-check & production build
npm run build
```
