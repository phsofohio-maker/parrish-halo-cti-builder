# Phase 3B: Financial Risk Engine

**Prerequisites:** Phase 3A complete (audit defense functional). Read `COMMAND-CENTER.md`.
**Goal:** Hospice cap tracking, reimbursement forecasting, denial cost analysis, and financial dashboard linking documentation quality to revenue impact.
**Estimated Effort:** 2–3 sessions

---

## Context

Hospice organizations have a Medicare aggregate cap — a per-beneficiary spending limit. If total Medicare payments exceed the cap, the organization must repay the overage. Additionally, claim denials directly impact revenue. This module connects documentation compliance (CDI, pre-bill, audit) to financial outcomes.

---

## Task 1: Hospice Cap Tracking

### 1a. Cap Calculation Engine

Create `src/lib/cap-tracker.ts`:

Track the aggregate cap:
- Per-beneficiary cap amount (updated annually by CMS — make configurable)
- Running total of Medicare payments per cap year
- Projected end-of-year total based on current census and average per-patient cost
- Cap overage risk (how close is the org to exceeding the cap)

### 1b. Cap API

- `GET /api/financial/cap-status` — current cap utilization and projection
- `GET /api/financial/cap-by-patient` — per-patient contribution to cap utilization

### 1c. Projection Model

Project cap utilization through end of cap year based on:
- Current census size and composition (level of care mix)
- Historical per-patient daily cost by level of care
- Anticipated admissions and discharges
- Seasonal patterns

---

## Task 2: Reimbursement Forecasting

### 2a. Per-Patient Forecasting

For each active patient, forecast:
- Remaining reimbursement for current certification period
- Expected total reimbursement through end of cap year (based on projected length of stay)
- Risk-adjusted reimbursement (discount by denial probability from Audit module)

### 2b. Census-Level Forecasting

Aggregate patient-level forecasts:
- Total expected revenue for current month/quarter/year
- Revenue at risk from documentation deficiencies
- Revenue impact of improving CDI scores (model: "if CDI composite improves from 72% to 85%, denial risk decreases by X%, saving $Y")

---

## Task 3: Denial Cost Analysis

### 3a. Denial Impact Calculator

Create `src/lib/denial-costs.ts`:

For each denial:
- Direct cost: lost reimbursement for the denied period
- Appeal cost: estimated staff time and administrative cost for appeal
- Recovery probability: historical appeal success rate by denial reason
- Net expected loss: (1 - recovery probability) × direct cost + appeal cost

### 3b. Documentation Gap → Revenue Link

Map specific documentation deficiencies to revenue impact:
- "Missing face-to-face encounter → $X average denial cost"
- "Improvement language in CTI → $Y average denial cost"
- "Incomplete CDI scoring → $Z average denial cost"

This creates a financial business case for documentation improvement.

---

## Task 4: Financial Dashboard UI

### 4a. Replace the Stub Page

Replace `src/app/(dashboard)/financial/page.tsx` with:

**Key Metrics Row:**
- Cap utilization (% of cap used, with projection line)
- Revenue at risk (from audit risk scores)
- Average reimbursement per patient per day
- Denial cost YTD

**Cap Tracker Visualization:**
- Bar or gauge chart showing cap utilization vs. limit
- Projection line showing where the org is headed
- Color coding: green (< 80% utilized), amber (80-95%), red (> 95%)

**Revenue at Risk Table:**
- Patient list ranked by revenue at risk
- Click-through to audit risk profile
- Drill-down to specific documentation gaps causing the risk

**Denial Cost Breakdown:**
- By denial reason
- By LCD category
- By clinician
- Trend over time

### 4b. Financial Reports

Create exportable reports:
- Monthly financial risk summary
- Cap utilization report
- Denial cost analysis
- Revenue impact of documentation improvements

---

## Completion Checklist

- [ ] Cap calculation engine with configurable per-beneficiary amount
- [ ] Cap projection model based on census and cost patterns
- [ ] Per-patient reimbursement forecasting
- [ ] Census-level revenue forecasting with risk adjustment
- [ ] Denial cost calculator with appeal recovery modeling
- [ ] Documentation gap to revenue impact mapping
- [ ] Financial dashboard with cap tracker, revenue at risk, denial costs
- [ ] Exportable financial reports
- [ ] Integration with billing system data (if available) or manual entry
- [ ] Module status updated to FUNCTIONAL in COMMAND-CENTER.md
- [ ] `npm run build` passes
