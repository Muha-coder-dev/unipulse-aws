# UniPulse v2.0 (`unipulse-aws`)

**Real-Time Campus Transit, Timetable-Backed Hall Availability & Works Fault Reporting for the University of Ilorin (Unilorin).**

---

## Core Modules

- **Home (`/`):** Text-first editorial landing page with Unilorin aerial backdrop, concise 3-column campus overview, data transparency strip, and instant workspace launch (`Open Campus Pulse` & `Preview as Works Admin`).
- **Live Pulse (`/pulse`):** Timetable-backed lecture halls & study spaces (`LT 1`, `NLH`, `ETF Hall`, `CIS Lab 2`, `CBT Lab B`, `Main Library`) showing scheduled courses, next TDB / evening reading windows, live availability updates, and Works Department fault resolution (`Fault Reported → In Progress → Resolved`) including `Rubiks Hostel` and `Sanusi Hostel`.
- **Park & Transit (`/transit`):** Live queue check-ins (`Light`, `Moderate`, `Heavy`) across `School Park (Terminus)`, `PS Gate`, `Tanke Junction`, `Tippa Garage`, and `Keke / Shuttle Stand` with `Verified Park Admin` vs. `Student Check-In` badges, 30-minute rush guidance, and Departure Alerts.
- **Report Fault (`/report`):** Targeted Unilorin hall & hostel selector with Works fault categories (`Dead Bulbs / Lighting`, `Broken Fan / AC`, `Faulty Socket`, `Projector / PA`, `Water / Plumbing`), direct S3 presigned photo upload (`POST /uploads/presign`), and optional WhatsApp Resolution Alerts.

---

## AWS Serverless Pipeline

- **Amazon Cognito:** Role-scoped JWT auth (`Student`, `Works Admin`, `Verified Park Admin`)
- **Amazon API Gateway (HTTP API) + AWS Lambda:** `/venues`, `/faults`, `/transit`, `/uploads/presign`, `/admin/connect`
- **Amazon DynamoDB:** Low-latency campus hall, fault, and transit check-in persistence
- **Amazon S3:** Direct presigned photo uploads
- **Amazon SNS:** Works Department escalation and resolution receipts

---

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
npm run build
```
