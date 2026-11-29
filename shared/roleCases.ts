export type RoleExhibit = { id: string; title: string; type: string; body: string };
export type RoleCaseConfig = {
  id: "full-stack-developer" | "data-analyst";
  role: string;
  title: string;
  incident: string;
  exhibits: RoleExhibit[];
  diagnosticFocus: string;
  roadmapGaps: [string, string, string];
  portfolioProject: string;
};

export const ROLE_CASES: RoleCaseConfig[] = [
  {
    id: "full-stack-developer",
    role: "Full Stack Developer",
    title: "THE DUPLICATE RESPONSE.",
    incident: "After a routine application update, users report duplicate and inconsistent rows in the activity list. The API reports four records, yet the screen sometimes shows six or repeats the first page. Determine whether the source, service, client state, or request sequence explains the discrepancy.",
    diagnosticFocus: "Distinguish persisted database facts, API contract, request behavior and client-side state updates. Cite inspected exhibit IDs and do not infer a database defect from a duplicated display alone.",
    roadmapGaps: ["Trace a UI symptom across network, service and persistence layers", "Make refresh/filter state updates idempotent and testable", "Add contract and integration checks for paginated API behavior"],
    portfolioProject: "Build a small paginated activity feed with a documented API contract, refresh/filter behavior, unique-row invariants and tests that demonstrate repeated page requests do not duplicate rendered records.",
    exhibits: [
      { id: "api-response", title: "API responses", type: "NETWORK PAYLOAD / JSON", body: "GET /api/v2/activity?page=1&limit=2\nHTTP 200 · request IDs req-71, req-72\nBoth responses: { items: [{id:'A-101'}, {id:'A-102'}], total:4, page:1 }\nETag and updatedAt are identical.\nPage 2 returns A-103 and A-104; no repeated IDs across pages." },
      { id: "frontend-state", title: "Frontend state snapshot", type: "CLIENT STATE TRACE", body: "Before refresh: [A-101, A-102, A-103, A-104]\nRefresh response: A-101, A-102\nRendered state: [A-101, A-102, A-103, A-104, A-101, A-102]\nReact update: setRows(previous => [...previous, ...response.items])\nNo deduplication; refresh is intended to replace the active query result." },
      { id: "backend-logs", title: "Backend request logs", type: "SERVICE LOG", body: "09:14:11 req-71 GET /api/v2/activity page=1 limit=2 status=200 rows=2\n09:14:11 req-72 GET /api/v2/activity page=1 limit=2 status=200 rows=2\nBoth handled by build 2.14.0; identical query hash and response ETag.\nNo retry, write, or database mutation recorded." },
      { id: "database-records", title: "Database records", type: "PERSISTENCE AUDIT", body: "activity table count for account 44: 4\nA-101, A-102, A-103, A-104 each has a unique primary key.\nNo duplicate rows; created_at values span 09:02–09:09.\nRead replica lag: 0.2 seconds (normal threshold < 2 seconds)." },
      { id: "code-change", title: "Recent code changes", type: "COMMIT DIFF", body: "Commit 8f4c1 · activity list refresh\nPrevious: setRows(response.items)\nUpdated: setRows(previous => [...previous, ...response.items])\nReason in review: reuse pagination append behavior.\nRefresh and page-load paths now call the same append helper." },
      { id: "network-trace", title: "Validation and request trace", type: "CLIENT / NETWORK TIMELINE", body: "User selects Refresh.\n09:14:11.012 manual refresh starts req-71 (page=1).\n09:14:11.018 filter effect also fires req-72 (same page and query).\n09:14:11.083 req-71 resolves; page 1 appended.\n09:14:11.091 req-72 resolves; same page appended again.\nNo request cancellation or query-generation guard." },
    ],
  },
  {
    id: "data-analyst",
    role: "Data Analyst",
    title: "THE REVENUE RECONCILIATION.",
    incident: "Finance reports $842,600 in revenue for January 2026, while the executive dashboard shows $811,400 for that same period. Both teams say they used the January report. Reconcile the measure, filters and transformations before deciding whether either result is wrong.",
    diagnosticFocus: "Reconcile gross captured order value against net sales after refunds. Verify missing-value handling and date boundaries separately; do not call a metric-definition difference an arithmetic error.",
    roadmapGaps: ["Define revenue grain and gross-versus-net metric semantics", "Reconcile refunds, NULL handling and dashboard transformations", "Validate date filters and publish a reproducible metric contract"],
    portfolioProject: "Create a sales reconciliation report that defines gross and net revenue, validates date boundaries and missing values, reconciles SQL with a dashboard, and documents the chosen business metric.",
    exhibits: [
      { id: "source-data", title: "Source transaction summary", type: "WAREHOUSE SOURCE / JAN 2026 UTC", body: "Captured orders (gross_amount): $842,600\nRefund adjustments linked to these orders: $31,200\nVoided orders: $0 included in captured total\nNet after refunds: $811,400\nTransaction IDs are unique; 14 rows have NULL refund_amount because no refund was issued." },
      { id: "sql-query", title: "Finance SQL", type: "QUERY REVIEW", body: "SELECT SUM(gross_amount) AS revenue\nFROM fact_orders\nWHERE paid_at >= '2026-01-01 00:00:00+00'\n  AND paid_at <  '2026-02-01 00:00:00+00'\n  AND status IN ('paid','partially_refunded','refunded');\nResult: $842,600\nQuery sums gross captured value; it does not subtract refund adjustments." },
      { id: "dashboard-calc", title: "Dashboard calculation", type: "METRIC DEFINITION", body: "Metric label: NET SALES\nCalculation: SUM(gross_amount) - SUM(refund_amount)\nJanuary: $842,600 - $31,200 = $811,400\nDashboard filter: captured/paid orders, excluding voided orders.\nVisible title in executive view shortens 'Net Sales' to 'Revenue'." },
      { id: "missing-values", title: "Missing-value audit", type: "DATA QUALITY CHECK", body: "14 NULL refund_amount values all belong to orders with no refund event.\nTransformation uses COALESCE(refund_amount, 0).\nNo missing gross_amount among paid orders.\nReconciliation test: gross $842,600; refund $31,200; net $811,400." },
      { id: "date-filters", title: "Date filter comparison", type: "PERIOD BOUNDARY CHECK", body: "Finance SQL: paid_at >= Jan 1 00:00 UTC and < Feb 1 00:00 UTC.\nDashboard: same UTC half-open interval on paid_at.\nBoundary counts: 0 rows excluded at start; 0 rows included at Feb 1.\nTimezone and reporting-period filters match." },
      { id: "transform-history", title: "Transformation history", type: "MODEL / DASHBOARD CHANGELOG", body: "Model v3.8 introduced refund_amount; NULL refunds normalized to 0.\nDashboard measure was deliberately changed from Gross Revenue to Net Sales.\nExecutive tile label was shortened during a layout update; tooltip retains 'net of refunds'.\nNo SQL or dashboard arithmetic defect found in this run." },
    ],
  },
];
