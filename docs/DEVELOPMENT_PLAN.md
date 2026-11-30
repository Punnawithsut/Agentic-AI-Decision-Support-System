# ShelfFlow — Development Plan

**Status:** Draft
**Date:** 2026-11-30
**Basis:** `README.md`, `docs/COMPACT.pdf`, `docs/FULL_DETAIL.pdf`, and the current repository state at commit `57a59c4` (`feat/init-betterAuth`).

---

## 1. Purpose

This plan converts the feature scope in the proposal documents into an implementable, testable sequence of work. It records the **current state of every feature**, defines **phases with exit criteria**, and makes the local-first / human-approval constraints explicit so they are not lost during implementation.

The plan deliberately treats AWS as an optional funded demonstration, not a completion dependency, matching the README and the "zero-cost first" strategy in `FULL_DETAIL.pdf`.

---

## 2. Non-negotiable constraints (from README + proposal)

These rules apply to every phase and every feature:

1. **Local-first.** The complete MVP must run with local PostgreSQL, local CSV files, and a mock agent. Paid AWS AI services are optional.
2. **The agent never touches data directly.** It receives only approved tools; no generic SQL, shell, or "update anything" endpoint.
3. **Backend is the source of truth.** Deterministic services calculate all quantities, risks, and scores. The model selects tools and explains results.
4. **Scope on every query.** Every tool and route re-validates organization and store scope; IDs supplied by the model are never trusted.
5. **Human approval for state changes.** Draft → pending → approved/rejected are separate states. No automatic disposal, purchase, transfer, or layout activation.
6. **Evidence for every recommendation.** Recommendations carry evidence IDs, assumptions, and a data timestamp; tool calls are logged.
7. **CSV is the integration boundary.** No live POS, ERP, procurement, or warehouse integration in the MVP.
8. **Layering.** `routes → services → repo → database`, with `domain/` for rules and `tools/` as thin adapters. Routes contain no SQL; tools contain no database access.
9. **Naming conventions.** Follow `README.md` §Naming conventions exactly (file names, API paths under `/api/v1`, snake_case DB identifiers, branch names).

---

## 3. Feature state inventory

**State legend**

| State | Meaning |
| --- | --- |
| **Done** | Implemented and verified in the current repository. |
| **Partial** | foundation exists, but the feature is not usable end to end. |
| **Planned** | In scope for the MVP, not started. |
| **Optional** | In scope only if funding/credits are available; local equivalent exists. |
| **Out of scope** | Explicitly excluded from the MVP. |

### 3.1 Foundation and infrastructure

| Feature | State | Evidence / next action |
| --- | --- | --- |
| Repo structure, root scripts, CI workflow | Done | `package.json`, `.github/workflows/ci.yml` |
| Docker Compose PostgreSQL | Done | `infra/compose.yaml` |
| Bun + Elysia API, `/api/v1/health` | Done | `backend/src/server.ts` |
| Drizzle ORM + migrations | Done | `backend/drizzle/`, `backend/src/db/client.ts` |
| OpenAPI / Swagger UI | Done | `@elysiajs/openapi` in `server.ts` |
| Better Auth email sign-up / sign-in / sign-out | Done | `auth.route.ts`, `auth.service.ts` |
| Session + scoped auth middleware, duplicate-email check | Done | `auth.middleware.ts`, `auth.repo.ts` |
| Frontend scaffold (Next.js + Tailwind) | Partial | Default `create-next-app` page only; no app routes |
| `docs/local-stack-setup.md` referenced by README | Planned | File does not exist yet; create during Phase 0 close-out |

### 3.2 Module 1 — Authentication and Organization Management

| Feature | State | Evidence / next action |
| --- | --- | --- |
| Email authentication | Done | Better Auth + `/api/v1/auth/*` |
| User profile / onboarding gate (`/login` → `/onboarding`) | Planned | No onboarding route; add `onboardingCompleted` or equivalent |
| Create organization; owner role | Planned | `organizations`, `organization_members` tables missing |
| Join organization with secure, revocable join code | Planned | 8 chars, unambiguous alphabet, store hash, regenerate/revoke |
| Roles: owner / manager / staff | Planned | Current `role` is `user`/`admin` only; align with proposal |
| Stores + store locations; active store selection | Planned | `stores`, `store_locations` missing |
| Organization/store scope enforcement on all queries | Planned | Only session auth exists; add scoped context middleware |
| Audit of sensitive actions | Planned | `audit_logs` table missing |

### 3.3 Module 2 — Data Import from CSV

| Feature | State |
| --- | --- |
| Upload, detect/select file type, column mapping | Planned |
| Validation (required columns, dates, quantities, duplicates, references) | Planned |
| Preview valid/invalid rows and plain-language errors | Planned |
| Confirm import; `import_jobs` / `import_errors` records | Planned |
| Append vs replacement mode; duplicate/conflict rejection | Planned |
| Import audit record and data-quality warning | Planned |

Four supported file types: product master, store/location master, batch stock, daily sales history.

### 3.4 Module 3 — Batch Inventory System

| Feature | State |
| --- | --- |
| Batch records (received/remaining/reserved, dates, status) | Planned |
| Immutable stock movement ledger (`inventory_transactions`) | Planned |
| Remaining shelf life and available quantity calculation | Planned |
| Sales records and sales queries | Planned |
| FIFO-like batch allocation assumption (explicitly labelled) | Planned |
| Batch list/detail pages with risk evidence | Planned |

### 3.5 Module 4 — Dashboard

| Feature | State |
| --- | --- |
| Backend risk summary (`/dashboard/summary`, `/risk/expiry`) | Planned |
| Risk cards, expiry table, pending actions, data-quality warnings | Planned |
| Filters: store, category, product, expiry window, risk level | Planned |
| Drill-down to batch detail and link to heatmap | Planned |
| Optional agent panel on dashboard | Planned (Phase 5) |

### 3.6 Module 5 — Notification and Recommendation (agentic core)

| Feature | State | Notes |
| --- | --- | --- |
| `AgentProvider` interface | Planned | Implementations: Mock, OpenCode, optional Bedrock/AgentCore |
| `MockAgentProvider` (deterministic, repeatable tests) | Planned | Build first; required fallback |
| `OpenCodeAgentProvider` (free model when available) | Planned | Provider must remain replaceable |
| Tool registry: name, description, input/output schema, permission level | Planned | Backend validates user, org, store, and arguments |
| Read-only tools: store summary, expiry risks, batch detail, sales history, demand estimate, transfer candidates, layout position | Planned | Safe during investigation |
| Drafting tools: notification draft, recommendation draft, layout simulation, reorder review | Planned | May create drafts, never change operational stock |
| Approval tools: request approval, record decision, activate layout | Planned | Require authenticated authorized manager |
| Structured tool trace / evaluation logs | Planned | Needed for agent evaluation |
| Notifications (create, read, acknowledge, escalate) | Planned | `notifications` table present in proposal, absent from README list — see §7 |
| Recommendation draft with evidence IDs and assumptions | Planned | Draft ≠ approval ≠ execution |
| Approve/reject endpoints and UI | Planned | `POST /recommendations/:id/approve|reject` |
| Audit log page | Planned | `/settings/audit-log` |

**Autonomy levels:** Levels 1 (Observe) and 2 (Recommend) must be complete. Level 3 (Execute) is only a recorded, manager-approved action — never a live operational execution.

### 3.7 Module 6 — Store Heatmap Planner

| Feature | State |
| --- | --- |
| Layout versions, grid rows/columns, cells, shelf levels | Planned |
| Product chips, multiple products per shelf level, drag/drop | Planned |
| Demand / expiry / waste / stock-out indicators and legend | Planned |
| Storage compatibility and capacity checks | Planned |
| Layout simulation: current vs proposed, warnings, explanation | Planned |
| Save draft, compare, activate after confirmation, audit | Planned |

### 3.8 Evaluation and optional deployment

| Feature | State |
| --- | --- |
| Controlled dataset (30–50 products, 1–2 stores, 7–30 days sales) | Planned |
| Deterministic unit tests for domain rules | Planned |
| Agent scripted-question test set and tool-trace scoring | Planned |
| Baseline vs agentic user comparison tasks | Planned |
| AWS-mode demonstration (Cognito/API Gateway/Lambda/RDS/S3/Bedrock AgentCore) | Optional — funded only |
| Live POS, auto purchasing/disposal/transfer, 3D, computer vision, supplier negotiation, warehouse optimization, universal CSV importer | Out of scope |

---

## 4. Phase plan

Indicative durations are in weeks; re-baseline against the actual semester calendar. Phase numbers map loosely to the one-year roadmap in both PDFs (the repository is currently at the start of the proposal's months 3–4).

### Phase 0 — Close the foundation *(done / final cleanup)*

**Goal:** Make the local stack reproducible and documented.

- Create `docs/local-stack-setup.md` (linked from README but missing).
- Replace the default Next.js landing page with a minimal app shell and an API client using `credentials: "include"`.
- Add a smoke test that starts the API and checks `/health` and the OpenAPI document.

**Exit criteria:** A new clone can start PostgreSQL, migrate, run API and frontend, and open Swagger, following docs only.

---

### Phase 1 — Security boundary: onboarding, organization, stores *(proposal months 3–4)*

**Goal:** Establish the org/store scope that every later feature depends on.

- Schema and migrations: `organizations`, `organization_members`, `stores`, `store_locations`, `audit_logs`; extend `user` with onboarding status; align roles to owner/manager/staff (replace the current `admin` check).
- Join code: cryptographically random 8-character code from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`, normalized uppercase, unique constraint with retry, hashed at rest, revocable/regeneratable by owner.
- Onboarding flow: `/login` → `/onboarding` (create or join) → `/stores` (select active store) → `/dashboard`.
- Scoped context middleware that resolves `organizationId` and `activeStoreId` server-side for every route and tool.
- Audit service: record imports, approvals, edits, agent actions.

**Exit criteria:** Two organizations cannot read each other's data; an un-onboarded user cannot reach the dashboard; join-code create/join/regenerate works; scope tests pass.

---

### Phase 2 — CSV import and data foundation *(proposal months 3–4)*

**Goal:** Ingest the four agreed CSV types without silently repairing business data.

- `import_jobs`, `import_errors` tables and `POST /imports`, `GET /imports/:id`.
- Column mapping screen, validation rules from `FULL_DETAIL.pdf` §Module 2, row-level preview, error correction/removal, confirm step.
- Seed `fixtures/` with a valid and an invalid file per type.

**Exit criteria:** Valid/invalid row counts and error messages match the fixtures; duplicate batch codes, bad dates, negative quantities, and unknown store/product codes are rejected; every import writes an audit record.

---

### Phase 3 — Batch inventory, sales, and deterministic risk *(proposal months 5–6)*

**Goal:** Produce trustworthy numbers before any agent logic exists.

- `products`, `suppliers`, `batches`, `inventory_transactions`, `sales_records`, `risk_results` schema.
- Batch query API (`POST /batches/query`) and ledger-based movements; remaining days and available quantity.
- Domain functions with unit tests: moving/weighted-average demand, `expected_sales_before_expiry`, `estimated_surplus`, risk levels (expired/high/medium/low), stock-out and low-stock indicators.
- Dashboard API (`GET /dashboard/summary`, `GET /risk/expiry`) and the `/dashboard`, `/inventory/batches`, `/inventory/batches/:batchId`, `/imports` pages.

**Exit criteria:** Deterministic calculations match seeded expected results (target ≥90% agreement); all risk outputs include data timestamp and explanation; no calculation exists only in the browser.

---

### Phase 4 — Agentic decision support *(proposal months 7–8)*

**Goal:** Add the controlled agent loop on top of working deterministic services.

- `AgentProvider` interface; implement `MockAgentProvider` first, then `OpenCodeAgentProvider`. Keep `BedrockAgentCoreProvider` as an optional stub only.
- Tool registry with schemas, permission classes (read-only / draft / approval), org+store scope validation, structured JSON output with evidence IDs and data timestamp, and tool-call logging.
- Implement tools in dependency order: `get-store-summary`, `get-expiry-risks`, `get-batch-detail`, `calculate-demand-estimate`, `find-transfer-candidates`, then `create-recommendation-draft`, `request-manager-approval`, `record-manager-decision`. Add `get-product-sales-history`, `create-notification-draft`, `simulate-reorder-review`, and `get-layout-position` when their data exists.
- Notifications API and UI; recommendations list/detail with evidence, assumptions, tool-trace summary, approve/reject controls.
- `/assistant` page linking responses to the records used as evidence.

**Exit criteria:** Scripted questions call the correct tool on first attempt (target ≥80%); every draft has evidence and assumptions; zero unauthorized state-changing actions in tests; no unsupported claims when data is missing; mock provider passes the full test set.

---

### Phase 5 — Store Heatmap Planner *(proposal months 9–10)*

**Goal:** Make layout simulation a decision aid, not a visual gimmick.

- `layout_versions`, `product_positions` schema; grid configuration (rows/columns, cells, shelf levels, cell type, capacity, storage type).
- Drag/drop product chips, multiple products per shelf level, indicator legend (demand border, expiry fill/warning, waste icon, stock-out icon, incompatibility and insufficient-data markers).
- `GET /stores/:id/layouts`, `POST /layouts/:id/simulate`, `POST /layouts/:id/approve`; `simulate-product-placement` and `activate-layout-version` tools.
- Simulation returns validity, warnings, current vs proposed indicators, explanation, and `requiresApproval: true`. Language must stay associational — never claim causation.

**Exit criteria:** Storage/capacity violations are blocked or warned; proposed layout remains a draft until manager confirmation; activation writes an audit record; indicators are traceable to risk/demand/waste/stock-out data.

---

### Phase 6 — Evaluation and delivery *(proposal month 11–12)*

**Goal:** Test the research question and document honest limitations.

- Build the controlled dataset: 30–50 products, 1–2 stores, multiple batches, 7–30 days of sales, stock-outs, surplus batches, transfer candidates, simple layout.
- Run unit tests, scripted agent tests, and user comparison tasks (baseline table vs agentic workflow).
- Measure: task time, correct risk identification, tool-selection accuracy, explanation grounding, unsupported claims, unnecessary tool calls, tool-call success, approval-control violations, user confidence/perceived usefulness, latency.
- Write results, limitations (synthetic data, short sales history, heatmap association ≠ causation), and final demonstration script.

**Exit criteria:** Evaluation targets from the proposal are met or explicitly reported as not met; all security tests pass; dissertation chapters have evidence linked to tool traces and audit records.

---

### Phase 7 — Optional AWS demonstration *(funded only)*

**Goal:** Show AWS compatibility without making it a dependency.

- Preconditions: confirmed account, region, service access, and budget alerts.
- Map local components to Cognito, API Gateway, Lambda, RDS PostgreSQL, S3, Bedrock AgentCore Runtime/Gateway, EventBridge Scheduler, CloudWatch.
- Reuse the same tool contracts, database schema, approval rules, and evaluation dataset; compare local and AWS outputs on identical questions.
- Report as completed work only if actually funded and tested; otherwise document as future work.

---

## 5. Definition of done (per feature)

A feature is "Done" only when all of the following hold:

- Backend route/service/repo/domain layers follow `README.md` §Backend layering.
- Request/response schemas are validated; scope is checked server-side.
- Unit tests cover the deterministic logic; integration tests cover the API.
- State-changing operations require approval and write an audit record.
- UI is reachable from the documented page map and shows evidence, not just conclusions.
- Relevant docs (`backend/README.md`, root README, this plan's feature table) are updated.

---

## 6. Immediate next steps

1. Reconcile the two document discrepancies in §7 and record the decisions here.
2. Create `docs/local-stack-setup.md` and replace the default frontend landing page with the app shell.
3. Start Phase 1 with the organization/membership/store schema and migrations.
4. Introduce scoped context middleware and onboarding gate before any business data feature.
5. Set up the test harness (`bun test`) and seed fixtures early so every later phase has a repeatable baseline.

---

## 7. Open decisions / discrepancies to resolve

| # | Issue | Recommendation |
| --- | --- | --- |
| 1 | README data model omits `suppliers` and `notifications`; both PDFs include them. | Include both tables; they are required by Modules 3 and 5. Update the README list. |
| 2 | README lists 8 core tools; `FULL_DETAIL.pdf` Appendix A lists a larger set. | Use the PDF set as the registry superset; mark `get-product-sales-history`, `get-layout-position`, `create-notification-draft`, `simulate-reorder-review`, and `activate-layout-version` as required when their data exists. Update README §Core agent tools. |
| 3 | `FULL_DETAIL.pdf` includes "AWS deployment architecture" in MVP boundaries, but the same document and README say AWS is optional/cost-dependent. | Treat local mode as the completion criterion and AWS as an optional funded demonstration. |
| 4 | Current auth role values (`user`/`admin`) do not match proposed roles (owner/manager/staff). | Migrate role values in Phase 1 and update `adminSessionMiddleware` to a scoped role check. |
| 5 | README says "Zod or Elysia TypeBox"; code removed Zod in favour of Elysia `t`. | Standardise on Elysia `t` schemas and update the README wording. |
