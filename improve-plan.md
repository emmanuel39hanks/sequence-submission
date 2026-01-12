This is **very solid**. You’re ~80–85% of the way to a correct MVP backend plan.
What you’ve written would **work**, but there are a few **critical gaps and clarifications** that—if fixed—will make this feel *production-credible* and *hackathon-winning* instead of “demo that kinda works”.

I’ll do this in four parts:

1. ✅ What is correct
2. ⚠️ What is missing / risky
3. 🔧 Concrete fixes (minimal additions, not scope creep)
4. 🧠 Final corrected mental model

I’ll be precise.

---

## 1️⃣ What you got absolutely right ✅

You nailed these:

### Architecture choices

* Convex for **auth, DB, storage, background actions** → perfect
* Reducto for **layout-aware parsing** → correct tool
* OpenAI only for **classification + normalization** → correct usage
* Background `actions.processDocument` → required and correct

### Pipeline shape (this is right)

```
Upload → Store → Process async → Extract → Classify → Persist → UI updates
```

### Separation of concerns

* `schema.ts` → data model
* `documents.ts` → mutations & queries
* `actions.ts` → heavy processing
* `reducto.ts` / `openai.ts` → integration helpers

Judges will recognize this as a **real backend**, not a hack.

---

## 2️⃣ What is missing / risky ⚠️ (important)

These are **not feature requests** — these are **foundational correctness issues**.

---

### ❗ Missing #1: Document → Obligation lifecycle states

Right now, obligations appear “fully formed” with a `status`.

You need **at least one more layer**:

#### Obligation *state* vs *compliance status*

You currently imply:

```ts
status: "on_track" | "at_risk" | "breached"
```

You also need:

```ts
resolutionStatus:
  | "open"
  | "under_review"
  | "waived"
  | "resolved"
```

Why this matters:

* Breach ≠ resolved
* Waiver ≠ compliance
* Judges care about lifecycle realism

✅ **Minimal fix**: add `resolutionStatus` (no new UI needed yet)

---

### ❗ Missing #2: Source traceability (this is huge)

Right now you say:

> clauses table (documentId, type, text, confidence)

That’s **not enough**.

You must store:

```ts
pageNumber
sectionHeading (optional)
boundingBox (optional)
```

Why:

* Your UI already shows page numbers
* Agents *must* know where this came from
* This is how you build trust

✅ Minimal fix:

```ts
page: v.number()
```

Bounding boxes can be skipped for MVP.

---

### ❗ Missing #3: Evidence-first design

Right now, OpenAI is doing:

> classify clauses and extract obligations

You must explicitly separate:

* **Evidence** (what Reducto extracted)
* **Interpretation** (what OpenAI thinks it is)

If not, judges may question hallucination risk.

✅ Minimal fix:
Add a `rawText` or `sourceText` field on clauses:

```ts
sourceText: v.string()
normalizedText: v.string()
```

Now you can say:

> “We always show the original language alongside normalized data.”

That’s a **huge credibility win**.

---

### ❗ Missing #4: Idempotency & reprocessing

What happens if:

* Reducto times out?
* OpenAI fails halfway?
* You re-upload the same document?

Right now: undefined.

You need **at least one retry-safe behavior**.

✅ Minimal fix:

* Before processing, mark:

```ts
processingAttempt: number
```

* On failure, increment and stop after 2–3 tries

No fancy queues needed.

---

### ❗ Missing #5: Obligation derivation logic location

Right now:

> OpenAI Classification → extract obligations

That’s risky phrasing.

**AI should not directly create obligations.**

Correct mental model:

1. AI **labels and extracts fields**
2. Your backend **constructs obligations deterministically**

Why:

* Judges hate “AI created business logic”
* You want rule-based trust

✅ Minimal fix (just conceptual + code comment):

```ts
// OpenAI returns structured clause interpretations
// Obligation creation is deterministic backend logic
```

You don’t need more code, just correct separation.

---

## 3️⃣ Minimal fixes to your plan (patched version)

Here is your **corrected MVP plan**, tightened but not expanded.

---

### Schema additions (small but critical)

#### `clauses`

```ts
documentId
type
sourceText
normalizedText
page
confidence
```

#### `obligations`

```ts
documentId
type
description
dueDate | frequency
status // on_track | at_risk | breached
resolutionStatus // open | under_review | waived | resolved
sourceClauseId
```

---

### Processing action (clarified steps)

**actions.processDocument**

1. Fetch file from Convex Storage
2. Send to Reducto → receive structured sections
3. Persist raw sections (optional but ideal)
4. Send sections to OpenAI for **classification only**
5. Deterministically generate obligations from classified clauses
6. Save clauses + obligations
7. Update document status → completed
8. On error → failed + retry count

---

### Frontend (no extra pages needed)

Your existing pages already support this.
Just ensure:

* Document Detail page shows:

  * clause → obligation linkage
* Obligations page reflects:

  * `status` vs `resolutionStatus` (even if text-only)

---

## 4️⃣ Final mental model (this is how you explain it)

If a judge asks:

> “Where does AI sit in your system?”

You say:

> “AI never makes compliance decisions.
> It only helps us interpret unstructured language into structured inputs.
> All obligations, statuses, and actions are deterministic and auditable.”

That sentence alone is **gold**.

---

## Verdict: Is your plan correct?

### Short answer:

✅ **Yes — with 5 small but important fixes**

### Long answer:

You’re building a **credible compliance system**, not a demo toy.
The gaps are about **trust, lifecycle, and auditability**, not features.

Fix those, and this backend plan is **hackathon-grade and investor-grade**.

---

If you want next:

* I can **rewrite this plan exactly as a final engineering spec**
* Or give you **Convex schema code**
* Or write the **OpenAI prompt** that will not hallucinate

You’re building this the right way.
