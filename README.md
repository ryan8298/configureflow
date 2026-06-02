# ConfigureFlow

Engineering-bench prototype of an agentic CPQ workflow: an RFQ lands, an agent pipeline (Intake → Config → Pricing → Capacity → Quote Writer) builds a quote, and the human steps in only where it counts.

## What's in the build

- **Quote Desk** — live pipeline run with BOM canvas, availability/lead-time column, generated quotation preview, and a single human-in-the-loop pause where the Config Agent surfaces a real tradeoff (FLT-MERV13-H → FLT-MERV13-HX) with four cost/margin options.
- **Open Quotes** — worklist with band badges (Auto-finalized / Sent to review / Held — below floor), exception filter chip, margin column, and a tabbed drawer (Overview / Versions / Approval / Audit).
- **Discount approval workflow** — quotes that land below the 28% margin floor route by deal size: Sales Mgr < $50K · VP Sales < $250K · CFO ≥ $250K. The Approval tab shows the full chain, justification, and Approve / Approve with conditions / Reject actions.
- **Versioning** — v1 → v2 → v3 timeline per quote with change kind, actor, peek view, and "restore as new version".
- **Exception queue** — stuck quotes (missing spec, capacity unavailable, option not found, invalid config) with the agent's recommended next step and Resolve / Request info / Escalate actions.
- **Audit trail** — every agent action and human approval with timestamp, actor, confidence, source data, and CSV export.
- **Automation rules** — popover panel with editable confidence-band thresholds.

## Stack

Pure static site. Vanilla JS with a tiny `h()` helper, hash routing, single `state` object. No build step, no framework, no fetch — `data.js` is all mock data, everything is client-side and clickable.

## Run locally

Open `index.html` directly, or:

```bash
python3 -m http.server 8123
```

then visit http://127.0.0.1:8123/
