# Qadence Reporting Prototype

A standalone, frontend-only prototype of Qadence Reporting. It uses fictional local data and does not connect to Qadence, authentication, a backend, a database, AI services, or external systems.

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:4173`.

## Verify and build

```bash
npm test
npm run build
npm run preview
```

The static production build is written to `dist/` and can be deployed to any static host with history fallback to `index.html`.

## Included journeys

- Reporting home and capability-controlled report cards
- Weekly Insights derived from status events
- Task Completion metrics, filters, and underlying task rows
- Project Timeline with expected/actual progress and editable actual values
- Project Time Allocation with details, filtering, grouping, CSV, and XLSX export
- Validated manual allocations with audit history
- Super Admin configuration, member roles, and manual eligibility
- Project Squad creation, editing, membership, and deletion
- Manual and simulated AI task-status events that recalculate reports
- External Access instructions and simulated payload preview
- Demo-user switching, local persistence, and complete reset

## Demonstration rules

- The demo timezone is `Africa/Lagos`.
- Weekly periods run from Monday 00:00 to Saturday 00:00 exclusive.
- Every status except Not Started, Blocked, and Completed is active.
- A closed active interval belongs to the actor who entered that status.
- Open intervals are flagged and excluded until closed.
- Overlapping time within one project counts once; time across different projects is split equally.
- Manual submissions replace automatic allocations for complete submitted periods.
- Manual-only hours remain unavailable.
- Project filtering does not renormalise a person's allocation percentages.
- Squad reporting uses current membership.
- Timeline health uses an explicitly provisional ±5 percentage-point tolerance.
- Review is inspection-only; there is no approval or locking workflow.

These are prototype simulations where production business rules are still pending.

## Persistence

Relevant changes are stored in browser localStorage under `qadence-reporting-demo-v1`. Use **Reset demo** in the application to restore the original seed.
