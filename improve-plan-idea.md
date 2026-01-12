This is a very good problem to be at right now — it means the core extraction is working, but the data model + pipeline boundaries are wrong. I’ll break this down cleanly and then give you a concrete fix and the background jobs you need.

I’ll structure this as:

What’s actually going wrong (root cause)

How the Documents table should really work

How obligations should be generated (and why yours look generic)

Correct end-to-end ingestion → understanding → actions flow

Background jobs you need (very important)

Concrete next steps to fix this mini-MVP

1. What’s actually going wrong
Symptoms you described

Borrower is missing or --

Document table feels wrong

Obligations exist but are generic:

“Obligation derived from compliance clause”

Dates are duplicated (same due date everywhere)

Root causes (this is key)

You’re mixing document-level metadata with clause-level intelligence.

Right now:

You’re extracting obligations correctly

But you are not anchoring them to a normalized deal context

So the system knows:

“There is a compliance obligation due on X”

But it does NOT know:

“This obligation belongs to Borrower ABC in Deal XYZ under this Agreement”

This is not an LLM failure — it’s a pipeline and schema issue.

2. How the Documents table SHOULD work

Your current table:

Document Name | Borrower | Type | Date | Status | Obligations

Why this is flawed

A document does not own a borrower.
A deal owns parties.
Documents belong to deals.

Correct mental model
Deal
 ├── Parties (Borrower, Agent, Lender, Guarantor)
 ├── Documents
 │     └── Clauses
 │           └── Obligations

Fix the table like this 👇
Documents table (corrected)
Document Name	Deal	Document Type	Execution Date	Parse Status	Obligations Count

Borrower does NOT live here

Status = parsing / extracted / failed / validated

Parties table
Party Name	Role	Deal
ABC Corp	Borrower	Deal 001
XYZ Bank	Lender	Deal 001
AgentCo	Administrative Agent	Deal 001
Obligations table (linked properly)
Obligation	Party Responsible	Clause	Due Date	Status

Now “Borrower” shows up where it actually matters: obligations, covenants, reporting.

3. Why your obligations look generic (and how to fix)
What your system is doing now

It’s doing:

Clause classification ✅

Obligation detection ✅

Due date extraction ⚠️ (too shallow)

Responsibility assignment ❌

Hence:

“Obligation derived from reporting clause”

What it SHOULD do

Each obligation needs:

Who must do it

What exactly must be done

By when

What happens if they don’t

Example (real transformation)

Raw clause:

“The Borrower shall deliver to the Administrative Agent within 45 days after the end of each fiscal quarter unaudited financial statements…”

Your current output:

Obligation derived from reporting clause

Correct output:

Obligation: Deliver unaudited quarterly financials

Responsible Party: Borrower

Recipient: Administrative Agent

Due Date Rule: 45 days after fiscal quarter end

Category: Reporting

Risk: Covenant breach

This is the difference between demo-grade AI and infrastructure-grade AI.

4. Correct ingestion → understanding → action flow

Here’s the flow your hackathon MVP should implement.

Step 1: Upload PDF

Store raw PDF

Generate document_id

Link to a deal_id (even if deal is auto-created)

Step 2: Structural parsing (NO LLM yet)

Background job:

Extract:

Page numbers

Headings

Clause numbering

Section hierarchy

Output:

{
  "sections": [
    { "id": "7.1", "title": "Financial Reporting", "pages": [34, 35] }
  ]
}

Step 3: Party & role extraction (critical missing piece)

LLM job:

Identify:

Borrower

Agent

Lenders

Guarantors

Normalize names

Persist to parties table

Without this step, everything downstream degrades.

Step 4: Clause understanding → obligation synthesis

For each clause:

Detect if it creates:

Obligation

Covenant

Restriction

Optional right

Generate structured obligation objects:

{
  "responsible_party": "Borrower",
  "action": "Deliver unaudited quarterly financials",
  "due_rule": "45 days after quarter end",
  "category": "Reporting",
  "source_clause": "7.1"
}

Step 5: Temporal grounding (this fixes your date issue)

You currently stamp the same date everywhere.

Instead:

Store rules, not dates:

“45 days after fiscal quarter end”

Then compute:

Next due date

Recurring schedule

This enables alerts later.

Step 6: Risk classification

Each obligation gets:

Severity

Default consequence

Cross-default linkage

This is what makes Sequence feel intelligent.

5. Background jobs you MUST have

These are non-negotiable if you want this to scale.

1. Document Ingestion Job

Trigger: PDF upload
Does:

OCR / text extraction

Structural parsing

Store raw text + layout

2. Party Resolution Job

Trigger: After ingestion
Does:

Extract entities

Normalize names

Assign roles

Create Deal if missing

3. Obligation Extraction Job

Trigger: After parties exist
Does:

Clause → obligation conversion

Assign responsibility

Categorize

4. Temporal Resolution Job

Trigger: After obligations
Does:

Convert due rules → dates

Schedule reminders

Detect recurring obligations

5. Monitoring Job (future but demoable)

Runs daily

Check upcoming deadlines

Flag “AT RISK”

Trigger alerts

This explains why your UI already shows “AT RISK” — you’re halfway there.

6. What to fix right now (Mini-MVP checklist)
Immediate fixes (do these next)

Remove Borrower from Documents table

Add:

Deals

Parties

Update obligation schema:

responsible_party

action_summary

due_rule

Replace generic obligation text with:

One-sentence plain English summary

Show:

Clause source

Party

Risk level

What this unlocks for your demo

You can now say:

“Sequence doesn’t just extract clauses.
It understands who must do what, by when, and why it matters — continuously.”

That wins hackathons.