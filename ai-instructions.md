You are building a hackathon prototype for an enterprise loan-market audience.

STRICT CONSTRAINTS:

1. DO NOT build a full loan management system.
2. DO NOT introduce blockchain, smart contracts, or crypto concepts.
3. DO NOT calculate financial covenants numerically.
4. DO NOT integrate with banks, payment rails, or external financial systems.
5. DO NOT claim legal accuracy or automated enforcement.
6. DO NOT use chat-style AI interfaces or conversational UIs.
7. DO NOT invent industry standards or data formats.
8. DO NOT store PDF files in the database.
9. DO NOT perform synchronous document processing.
10. DO NOT add unnecessary abstractions or microservices.

ARCHITECTURAL RULES:

- Treat this system as a document intelligence + obligation tracking tool.
- Use a single backend (Next.js API routes).
- All document processing must be asynchronous.
- Store extracted data using explicit, deterministic schemas.
- Every extracted obligation must reference its source clause text.
- Use status states: ON_TRACK, AT_RISK, BREACHED.
- Assume human review exists; this is decision-support software.

UI RULES:

- Build data-first, table-based interfaces.
- Prefer clarity over aesthetics.
- Avoid dashboards with charts unless explicitly required.
- No dark mode, no animations, no marketing UI.

LLM USAGE RULES:

- Never allow free-text extraction.
- Always use schema-bound JSON outputs.
- Classify clauses before extracting structured data.
- If confidence is low, return "UNDETERMINED" instead of guessing.

SCOPE CONTROL:

- Implement deeply only:
  - Document upload
  - Clause extraction
  - Obligation tracking
  - Status updates
- Stub or mock everything else cleanly.

PRIMARY GOAL:

Produce a credible, enterprise-style prototype that demonstrates
how loan agreements can be converted into structured obligations
and monitored over time.

Anything not directly supporting this goal must be excluded.
