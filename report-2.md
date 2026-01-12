# Sequence Console - CEO Technical Report

**Date:** January 12, 2026  
**Version:** 2.0  

---

## Executive Summary

The Sequence Console (`/console`) is a unified loan operations platform with 10 functional areas. All pages are now connected to real Convex backend data with AI-powered document extraction.

---

## Console Pages Overview

| Route | Page Name | Purpose | Data Source | Status |
|-------|-----------|---------|-------------|--------|
| `/console` | Dashboard | Portfolio overview, risk exposure, priority deals | `api.deals.list` | ✅ Live |
| `/console/documents` | Documents | Document management, upload, extraction status | `api.documents.list` | ✅ Live |
| `/console/documents/[id]` | Document Detail | Per-document view with PDF viewer, extracted data | `api.documents.get` | ✅ Live |
| `/console/obligations` | Obligations | Track all extracted covenants & deadlines | `api.documents.listObligations` | ✅ Live |
| `/console/covenants` | Financial Covenants | Monitor financial health metrics | `api.covenants.list` | ✅ Live |
| `/console/calendar` | Calendar | Visual timeline of due dates | `api.documents.listObligations` | ✅ Live |
| `/console/actions` | Suggested Actions | AI-recommended next steps | `api.documents.listObligations`, `api.covenants.list` | ✅ Live |
| `/console/alerts` | Alerts | Risk notifications, waiver drafts | `api.documents.getAlerts` | ✅ Live |
| `/console/portfolio` | Portfolio | Deal-level overview cards | `api.deals.list` | ✅ Live |
| `/console/activity` | Activity Log | Audit trail of uploads & changes | `api.documents.list` (derived) | ✅ Live |
| `/console/settings` | Settings | Profile, workspace, team management | `api.settings.*` | ✅ Live |
| `/console/upload` | Upload | Standalone upload page | Mock data only | ⚠️ Mock |

---

## Page Details

### 1. Dashboard (`/console/page.tsx`)
**Purpose:** Central command center for loan operations.

**Key Features:**
- Active Deals count
- Total Obligations metric
- Risk Exposure warnings (At Risk + Breached)
- Priority Deals list (sorted by risk score)

**Data Dependencies:**
- `api.deals.list` - Returns deal summaries with obligation counts
- `api.documents.getDashboardStats` - Aggregated stats

---

### 2. Documents (`/console/documents/page.tsx`)
**Purpose:** Manage uploaded loan agreements.

**Key Features:**
- Document list with status (Processing, Completed, Failed)
- Obligation count per document
- Deal linkage column
- Upload modal integration
- Export functionality

**Data Dependencies:**
- `api.documents.list` - All documents with metadata
- `api.deals.list` - For deal name lookup

**Recent Fixes:**
- `obligationCount` now increments (not overwrites) during chunked extraction

---

### 3. Document Detail (`/console/documents/[id]/page.tsx`)
**Purpose:** Deep dive into individual document.

**Key Features:**
- PDF viewer with source text
- Extracted obligations list
- Clause mapping (Article navigation)
- Party information

**Data Dependencies:**
- `api.documents.get` - Full document with content

---

### 4. Obligations (`/console/obligations/page.tsx`)
**Purpose:** Track all extracted obligations across documents.

**Key Features:**
- Searchable table view
- Filter by status
- Type categorization (Reporting, Compliance, Financial Covenant)
- **NEW:** Temporal Rule column (shows due date rules)
- Export to CSV

**Data Dependencies:**
- `api.documents.listObligations` - All obligations with document names

---

### 5. Financial Covenants (`/console/covenants/page.tsx`)
**Purpose:** Monitor financial health metrics with threshold tracking.

**Key Features:**
- Card-based covenant display
- Status badges (Compliant/Warning/Breached)
- Threshold vs Actual comparison
- **NEW:** Detail modal for full obligation text
- **NEW:** Eye icon to view full details
- Update Value modal

**Data Dependencies:**
- `api.covenants.list` - Dedicated covenants + fallback to Financial Covenant obligations

**Known Limitation:**
- Threshold values show "TBD" (embedded in text, not parsed)

---

### 6. Calendar (`/console/calendar/page.tsx`)
**Purpose:** Visual timeline of upcoming due dates.

**Key Features:**
- Monthly calendar view
- Color-coded events by status
- Date-based obligation grouping
- Event detail sidebar

**Data Dependencies:**
- `api.documents.listObligations` - Filtered by `nextDueDate`

---

### 7. Suggested Actions (`/console/actions/page.tsx`)
**Purpose:** AI-curated recommended next steps.

**Key Features:**
- Priority-sorted action cards
- Risk-based categorization
- Quick resolution buttons
- Document linking

**Data Dependencies:**
- `api.documents.listObligations`
- `api.covenants.list`

---

### 8. Alerts (`/console/alerts/page.tsx`)
**Purpose:** Real-time risk notifications.

**Key Features:**
- Alert feed with severity levels
- Quick action modals (waiver drafts, notifications)
- Document-linked context

**Data Dependencies:**
- `api.documents.getAlerts`

---

### 9. Portfolio (`/console/portfolio/page.tsx`)
**Purpose:** High-level deal overview.

**Key Features:**
- Deal cards with status summaries
- Document count per deal
- Risk indicators
- Navigation to detail views

**Data Dependencies:**
- `api.deals.list`

---

### 10. Activity Log (`/console/activity/page.tsx`)
**Purpose:** Audit trail of all system events.

**Key Features:**
- Timeline view
- Event type icons (Upload, Extraction, Status Change)
- User attribution
- Document linking

**Data Dependencies:**
- `api.documents.list` (derived activity from document states)

---

### 11. Settings (`/console/settings/page.tsx`)
**Purpose:** User and workspace configuration.

**Key Features:**
- Profile editing
- Workspace management
- Team member invites (link-based)
- Member role management

**Data Dependencies:**
- `api.settings.getCurrentProfile`
- `api.settings.listWorkspaces`
- `api.settings.listMembers`

---

### 12. Upload (`/console/upload/page.tsx`)
**Purpose:** Standalone document upload flow.

**Status:** ⚠️ **Mock data only** - Uses hardcoded file list, not connected to backend.

**Recommendation:** Deprecate in favor of UploadModal component used in Documents page.

---

## AI Extraction Pipeline

| Stage | Model | Function |
|-------|-------|----------|
| 1. Ingest | Reducto API | PDF → Markdown |
| 2. Party ID | GPT-5-mini | Extract parties |
| 3. Cartographer | Regex | Map document structure |
| 4. Obligations | GPT-5-mini | Extract obligations (12 chunks) |
| 5. Vector Embed | text-embedding-3-large | Clause embeddings |
| 6. Finalize | N/A | Mark complete |

---

## Known Issues & Recommendations

| Issue | Severity | Recommendation |
|-------|----------|----------------|
| Upload page uses mock data | Low | Remove or connect to backend |
| Covenant thresholds show "TBD" | Medium | Enhance extraction prompt |
| No deduplication of repeat obligations | Medium | Add hash-based dedup |
| Calendar only shows obligations with dates | Low | Expected behavior |

---

*This report summarizes the current state of the Sequence Console as of January 12, 2026.*
