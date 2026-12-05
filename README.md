# UniPulse v2.0 (`unipulse-aws`)

**Real-time smart campus platform for the University of Ilorin (Unilorin)** delivering live lecture hall and lab bookings, hostel & utility fault resolution, and predictive School Park bus queue intelligence.

---

## Core Capabilities

- **Public Landing & Role-Based Auth (`/`, `/auth`):** Campus hero powered by local `public/ABG/` Unilorin photography, interactive Campus Pulse Preview, and onboarding for **Students / Class Reps** and **Facility Admins** structured for Amazon Cognito JWT authentication with instant local session fallback.
- **Live Pulse (`/pulse`):** Unified board combining **Venue Availability & Bookings** (`/venues`, `/bookings`) with **Campus Utility & Hostel Fault Status** (`/faults`) across Rubiks Hostel, Sanusi Hostel, LT 1, NLH, ETF Hall, CIS Software Lab 2, Engineering Central Workshop, Faculty of Life Sciences Power Feeder, Main Library, and CBT Centre Lab B.
- **Park & Transit Intelligence (`/transit`):** Live queue tracking across School Park (Terminus), Permanent Site (PS) Gate, Tanke Junction, Tippa Garage, and Keke / Shuttle Stand with 30-minute rush-hour forecasts, one-tap student crowd check-ins, and Smart Departure Alerts.
- **Report Fault (`/report`):** Preset Unilorin & custom location reporting with priority levels, direct Amazon S3 presigned photo uploads (`/uploads/presign`), and optional **WhatsApp Resolution Alerts** paired with Amazon SNS admin alert closure.

---

## AWS Serverless Architecture

- **AWS Amplify:** Frontend hosting & CI/CD
- **Amazon Cognito:** Student & Facility Admin JWT authentication (`VITE_COGNITO_USER_POOL_ID`, `VITE_COGNITO_CLIENT_ID`)
- **Amazon API Gateway (HTTP API) + AWS Lambda:** `/venues`, `/bookings`, `/faults`, `/transit`, and `/uploads/presign`
- **Amazon DynamoDB:** Persistence for venues, bookings, faults, and transit check-ins
- **Amazon S3:** Direct presigned URL fault photo uploads
- **Amazon SNS + WhatsApp Alerts:** Admin escalation and automated resolution notifications

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Optional AWS environment configuration
cp .env.example .env

# 3. Run Vite dev server
npm run dev

# 4. Type-check and build
npm run build
```
