
---

# 1️⃣ LLM EXTRACTION PROMPT (STRICT, ENFORCED OUTPUT)

This is the **runtime prompt** used after Reducto parsing, when sending text to your LLM.

You should treat this as a **contract**: if the model violates it, you discard the output and retry.

---

## 📄 PROMPT: Loan Agreement → Operational Obligations

You are an expert loan operations analyst working for an **Administrative Agent** in a syndicated loan transaction.

Your task is to convert loan agreement text into **structured, operational obligations** that can be tracked over time.

This is NOT a summary task.

---

### CONTEXT

* The input is extracted text from a legally binding loan agreement.
* The agreement governs obligations across the life of a loan.
* Your output will be used in an automated compliance and monitoring system.

---

### DEFINITIONS (READ CAREFULLY)

* **Obligation**: Something a party MUST do.
* **Financial Covenant**: A metric that MUST be maintained.
* **Restriction**: Something a party MUST NOT do.
* **Right / Option**: Something a party MAY do.

Ignore clauses that do not create any of the above.

---

### REQUIRED OUTPUT FORMAT (JSON ONLY)

You MUST return valid JSON matching the schema below.

Do not include commentary or markdown.

```json
{
  "parties": [
    {
      "name": "string",
      "role": "Borrower | Administrative Agent | Lender | Guarantor",
      "confidence": 0.0
    }
  ],
  "obligations": [
    {
      "responsible_party": "Borrower | Administrative Agent | Guarantor",
      "action_summary": "One clear sentence in plain English describing exactly what must be done",
      "category": "Reporting | Financial Covenant | Payment | Notification | Compliance | Restriction | Other",
      "source_clause": "string",
      "source_page": number,
      "due_rule": "string (relative or absolute timing rule)",
      "recurrence": "One-time | Quarterly | Annual | Event-driven | Continuous",
      "next_due_date": "YYYY-MM-DD or null",
      "default_consequence": "Event of Default | Breach | Waiver Required | Other | Unknown",
      "severity": "Low | Medium | High",
      "confidence_score": 0.0
    }
  ]
}
```

---

### HARD RULES (VIOLATIONS = FAILURE)

* ❌ Do NOT use generic phrases like:

  * “Obligation derived from…”
  * “Compliance obligation”
* ❌ Do NOT guess parties — mark confidence low if unclear
* ❌ Do NOT flatten recurring obligations into a single date
* ❌ Do NOT omit responsible_party
* ❌ Do NOT invent consequences not stated or implied

If information is ambiguous, set fields to `null` and explain via low confidence.

---

### QUALITY CHECK BEFORE RESPONDING

Before outputting, silently verify:

* Would a loan agent trust this without reopening the PDF?
* Can this obligation be monitored automatically?

If not, refine.

---

# 2️⃣ BACKGROUND JOB ORCHESTRATION (WHAT RUNS, WHEN, AND WHY)

You **must** separate these jobs. This fixes your current extraction failures.

---

## 🧵 Job 1: Document Ingestion Job

**Trigger:** PDF upload
**Runs:** Immediately (async)

**Responsibilities:**

* Fetch PDF from storage
* Run Reducto parsing
* Extract:

  * Raw text
  * Page boundaries
  * Section headers
  * Clause numbering
* Persist:

  * `document_text`
  * `document_structure`

🚨 No LLM reasoning here.

---

## 🧵 Job 2: Party Resolution Job

**Trigger:** After ingestion job completes

**Responsibilities:**

* Identify all legal entities
* Assign roles:

  * Borrower
  * Administrative Agent
  * Lenders
  * Guarantors
* Normalize entity names
* Persist parties at **Deal level**

This job explains why your Borrower column is blank today.

---

## 🧵 Job 3: Obligation Extraction Job

**Trigger:** Parties resolved

**Responsibilities:**

* Iterate clause-by-clause
* Call LLM with strict prompt (above)
* Generate obligations with:

  * Responsible party
  * Due rules
  * Consequences
* Persist obligations linked to:

  * Clause
  * Document
  * Deal
  * Party

---

## 🧵 Job 4: Temporal Resolution Job

**Trigger:** Obligations created

**Responsibilities:**

* Convert due_rule → calendar dates
* Handle:

  * Recurring schedules
  * Event-driven timing
* Compute:

  * next_due_date
  * risk horizon
* Mark:

  * ON TRACK
  * AT RISK
  * BREACHED

This job enables alerts and dashboards.

---

## 🧵 Job 5: Monitoring Job (Daily Cron)

**Trigger:** Daily

**Responsibilities:**

* Recompute due dates
* Escalate status changes
* Trigger alerts
* Write audit log

---

# 3️⃣ GOLDEN JSON EXAMPLE (WHAT “GOOD” LOOKS LIKE)

Use this as your **test oracle**. If your system can’t output this quality, it’s not done.

---

```json
{
  "parties": [
    {
      "name": "Acme Holdings, Inc.",
      "role": "Borrower",
      "confidence": 0.97
    },
    {
      "name": "Global Bank N.A.",
      "role": "Administrative Agent",
      "confidence": 0.94
    }
  ],
  "obligations": [
    {
      "responsible_party": "Borrower",
      "action_summary": "Deliver unaudited quarterly financial statements to the Administrative Agent",
      "category": "Reporting",
      "source_clause": "Section 7.1(a)",
      "source_page": 38,
      "due_rule": "Within 45 days after the end of each fiscal quarter",
      "recurrence": "Quarterly",
      "next_due_date": "2026-02-14",
      "default_consequence": "Event of Default",
      "severity": "High",
      "confidence_score": 0.93
    },
    {
      "responsible_party": "Borrower",
      "action_summary": "Maintain a leverage ratio not exceeding 3.00 to 1.00 at the end of each fiscal quarter",
      "category": "Financial Covenant",
      "source_clause": "Section 6.7",
      "source_page": 45,
      "due_rule": "Tested at the end of each fiscal quarter",
      "recurrence": "Quarterly",
      "next_due_date": "2026-03-31",
      "default_consequence": "Breach",
      "severity": "High",
      "confidence_score": 0.95
    }
  ]
}
```

---

# 4️⃣ FIXING `ex10_1.pdf` STEP-BY-STEP (WHY IT FAILED)

### Why your current output is weak

* You skipped **Party Resolution**
* You collapsed clause → obligation too early
* You stamped a single static date everywhere
* You used generic summaries

---

### How to “rescue” this document (demo narrative)

**Before Sequence**

* Obligations buried across 200 pages
* No clear accountability
* Missed deadlines → defaults

**After Sequence**

1. Upload `ex10_1.pdf`
2. Parties auto-identified
3. Obligations extracted with owners + timing
4. Calendar + alerts activated
5. At-risk covenant flagged early
6. Waiver prepared before breach

This is a *perfect hackathon story*.

---

## 🔑 Final CEO Direction

You are now building:

* A **loan operations engine**
* Not a document AI toy

If you implement **just this**, you will outclass:

* Doc2Deal (too shallow)
* LoanFlow AI (too broad)

---