# Sequence Platform Documentation

## Overview
Sequence is an agentic AI platform designed to transform static credit agreements into dynamic, improved financial intelligence. By shifting from a document-centric to a **Deal-Centric** model, Sequence allows asset managers to monitor risks, track obligations, and manage parties across their entire portfolio in real-time.

## Key Features

### 1. Deal-Centric Architecture
Instead of treating files as isolated objects, Sequence organizes them into **Deals**.
- **Automatic Deal Creation**: Uploading a credit agreement automatically initializes a new Deal.
- **Party Extraction**: identifies Borrowers, Lenders, Agents, and Guarantors with high precision.
- **Portfolio View**: Aggregates risk scores and obligation statuses across all active deals.

### 2. Intelligent Ingestion Pipeline
Documents go through a sophisticated 4-step processing pipeline:
1.  **Ingestion & Parsing**: Converts PDF/Docx into structured text (using Reducto AI).
2.  **Party Identification**: Extracts legal entities and maps recognized roles.
3.  **Obligation Extraction**: Uses LLMs to identify operational covenants, reporting requirements, and critical dates.
4.  **Temporal Resolution**: Calculates precise due dates (e.g., "45 days after fiscal year end").

### 3. Smart Dashboard & Monitoring
- **Deal Dashboard**: High-level view of "Active Deals", "Risk Exposure", and "Upcoming Deadlines".
- **Risk Scoring**: Real-time calculation of deal health based on breached or at-risk obligations.
- **Action Center**: AI-driven suggestions for required actions (e.g., "Draft Waiver", "Notify Lenders").
- **Visual Calendar**: A unified calendar view of all reporting obligations across the portfolio.

### 4. Covenant Management
- **Structured Data**: Covenants are parsed into value, operator, and threshold (e.g., `Leverage Ratio < 4.5x`).
- **Compliance Tracking**: Compare actuals against thresholds to automatically flag status as "Compliant", "At Risk", or "Breached".
- **Activity Logging**: Full audit trail of every upload, status change, and user action.

## User Workflow

### Step 1: Ingest
- Navigate to **Console > New Deal**.
- Upload a Credit Agreement (PDF).
- The system automatically creates the Deal, extracts Parties, and begins analyzing Obligations.

### Step 2: Monitor
- Use the **Dashboard** to see an overview of your portfolio's health.
- Check **Actions** for immediate tasks (e.g., upcoming deliverables).
- View the **Calendar** to plan ahead for reporting cycles.

### Step 3: Manage
- Drill down into a specific **Deal** or **Document**.
- Review extracted **Obligations** and verify their status.
- Update **Covenant** values (e.g., inputting the latest quarterly EBITDA) to check compliance.

### Step 4: React
- If a breach is detected, use the **Alerts** module.
- Generate synthetic **Waiver Requests** or **Notification Emails** directly from the platform.

## Technical Stack
- **Frontend**: Next.js 14, Tailwind CSS, Framer Motion.
- **Backend**: Convex (Real-time database, Scheduler, Actions).
- **AI/ML**: OpenAI GPT-4o (Reasoning & Extraction), Reducto (Parsing).
- **Auth**: Better-Auth.

## Getting Started for Developers
1. **Clear Database** (if schema changes): `npx convex run admin:fullReset`
2. **Run Dev Server**: `npm run dev`
3. **Deploy**: `npx convex deploy`
