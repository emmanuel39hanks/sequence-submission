Perfect — let’s break this down clearly. I’ll describe **the UI as a senior engineer would design it for a credible, demo-ready prototype** and then map out **the tech stack** that fits your hackathon scope.

---

# **1️⃣ UI Description — Sequence**

The UI is **desktop-first, browser-accessible, table-driven**, focused on clarity and enterprise usability. Think “Notion + Bloomberg terminals” rather than flashy dashboards.

---

### **A. Landing / Home Page**

* **Header:** Sequence | Features | Solutions | Impact | Log In | Get Started

* **Hero Section:**

  * Headline: “Turn loan documents into structured, actionable data”
  * Subheadline: “Sequence uses AI to extract, standardise, and track key terms from complex loan agreements”
  * CTA buttons: *Book a Demo* | *Get Started*

* **Problem Section:**

  * Cards highlighting:

    * Manual Extraction → hours spent reviewing PDFs
    * Spreadsheet Chaos → risk of errors
    * Hidden Risks → missed deadlines

* **Solution Section:**

  * Key points in checklists with icons:

    * Extract key terms
    * Identify obligations
    * Normalise data
    * Surface risks

* **Impact Section:**

  * Efficiency | Accuracy | Transparency | Scalability
  * Optional simple table visual showing time saved / risk reduction

* **Footer:** Product | Features | Security | Enterprise | About | Careers | Contact

---

### **B. Dashboard / Core App**

**1. Document Upload Page**

* Drag & drop PDF upload
* Batch upload support
* Status column: *Processing*, *Completed*, *Error*
* Progress bar with estimated processing time
* Button: *View Extracted Data*

---

**2. Document Overview / Table Page**

* Table listing uploaded documents

  * Columns: Document Name | Uploaded Date | Status | # of Obligations | Action (View / Download JSON)
* Search & filter by document name, borrower, lender

---

**3. Clause Extraction Page**

* Split UI: Left = clause list, Right = clause preview
* Table of extracted clauses

  * Columns: Clause Type | Text Snippet | Source Page | Confidence | Status (ON_TRACK / AT_RISK / UNDETERMINED)
* Click row → preview full text of clause in side panel
* Action buttons: *Mark Reviewed*, *Add Note*, *Override Status*

---

**4. Obligations / Compliance Tracking Page**

* Table of borrower obligations

  * Columns: Obligation Type | Due Date | Status | Related Clause | Notes
* Timeline / calendar view optional for deadlines
* Filters: show *AT_RISK* or *Upcoming* obligations
* Color coding for statuses: green = ON_TRACK, yellow = AT_RISK, red = BREACHED

---

**5. Alerts / Notifications Page**

* List view of upcoming deadlines and obligations flagged as potential risks
* Columns: Document | Obligation | Due Date | Status | Action
* Optional: “Export to CSV / Share with team”

---

**6. Settings / Account Page**

* User profile / auth management
* API key / webhook management (optional)
* Schema management for extracted clause types

---

**UI Notes:**

* Focus on **tables, clear labels, and filters**.
* Avoid charts, fancy graphics, or dashboards — judges want clarity.
* Every clause or obligation must reference **its source text**.
* Multi-step actions (upload → process → review → track) should feel linear and predictable.

---

# **2️⃣ Tech Stack**

You want **rapid, credible, hackathon-ready stack** — here’s what fits:

---

### **Frontend**

* **Next.js** (React + SSR / SSG, fast dev)
* **TailwindCSS** (clean table styling + forms)
* Optional: **React Table** or **TanStack Table** for sortable/filterable tables
* ** BetterAuth** for authentication (email/password)

---

### **Backend**

* **Next.js API Routes** (all endpoints for document upload, processing, obligations CRUD)
---

### **Document Processing / AI**

* **Reducto.ai** API

  * For clause extraction, table extraction, text normalization
  * Supports PDF + images + multi-page
* **OpenAI API**

  * For schema-bound classification of clauses and obligations
  * Generate JSON output (never free-text)

---

### **File Storage**

* **Convex Storage** for uploaded PDFs
* Keep **file references only** in DB, do not store raw PDFs inline

---

### **Background / Async Processing**

**Convex Cron & Scheduler**

** for async document processing
* Workers:

* Fetch PDF → send to Reducto → classify clauses via OpenAI → store structured data

--

---

### **Data Schema Idea (simplified)**

```json
Document {
  id,
  name,
  uploadDate,
  status
}

Clause {
  id,
  documentId,
  type,
  textSnippet,
  sourcePage,
  confidence,
  status
}

Obligation {
  id,
  clauseId,
  obligationType,
  dueDate,
  status,
  notes
}
```

---

✅ This stack ensures:

* Fast build
* Credible enterprise demo
* Async processing of long PDFs
* Table-driven UI with clear obligations and deadlines

---