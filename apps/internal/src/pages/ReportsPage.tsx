import { useEffect, useMemo, useState } from "react";
import type { SalesReportOverviewDto, SalesReportPeriod, SalesReportQuery, WorkspaceDto } from "@bravos/contracts";
import { accountGeneration } from "../account-session.ts";
import { getSalesReport } from "../sales-report-api.ts";
import { ReportExportActions } from "./ReportExportActions.tsx";
import { ReportOverview } from "./ReportOverview.tsx";
import "./ReportsPage.css";

const periods = [
  { id: "today", label: "اليوم" },
  { id: "week", label: "الأسبوع" },
  { id: "month", label: "الشهر" },
  { id: "year", label: "السنة" },
  { id: "custom", label: "فترة مخصصة" },
] as const satisfies ReadonlyArray<{ id: SalesReportPeriod; label: string }>;

type ReportResult = { staffId: string; query: SalesReportQuery; data: SalesReportOverviewDto | null };

export default function ReportsPage({ workspace }: { workspace: WorkspaceDto }) {
  const [today] = useState(() => new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date()));
  const [period, setPeriod] = useState<SalesReportPeriod>("today");
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [branchId, setBranchId] = useState("");
  const [verifiedScope, setVerifiedScope] = useState<{ staffId: string; value: SalesReportOverviewDto["scope"] } | null>(null);
  const [result, setResult] = useState<ReportResult | null>(null);
  const [retry, setRetry] = useState(0);
  const staffId = workspace.staff.id;
  const query = useMemo<SalesReportQuery>(() => {
    const branch = branchId ? { branchId } : {};
    return period === "custom" ? { ...branch, period, from, to } : { ...branch, period };
  }, [branchId, period, from, to]);
  const ready = period !== "custom" || Boolean(from && to && from <= to);
  const current = result?.query === query && result.staffId === staffId ? result : null;
  const scope = verifiedScope?.staffId === staffId ? verifiedScope.value : null;
  const loading = ready && !current;
  const data = ready ? current?.data : null;

  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    const epoch = accountGeneration();
    const currentAccount = () => !controller.signal.aborted && accountGeneration() === epoch;
    void getSalesReport(query, controller.signal).then(
      (report) => {
        if (!currentAccount()) return;
        setResult({ staffId, query, data: report });
        setVerifiedScope({ staffId, value: report.scope });
      },
      () => {
        if (currentAccount()) setResult({ staffId, query, data: null });
      },
    );
    return () => controller.abort();
  }, [query, ready, retry, staffId]);

  return (
    <main className="shell reports-page" dir="rtl">
      <header className="reports-heading"><h1>التقارير</h1></header>
      <section className="card reports-panel reports-filter-bar" aria-label="فلاتر التقارير">
        <div className="reports-periods" role="group" aria-label="الفترة">
          {periods.map(({ id, label }) => (
            <button key={id} type="button" className="secondary" aria-pressed={period === id} onClick={() => setPeriod(id)}>
              {label}
            </button>
          ))}
        </div>
        {period === "custom" ? (
          <div className="reports-date-fields">
            <label>من <input type="date" value={from} max={to || undefined} onChange={(event) => setFrom(event.target.value)} /></label>
            <label>إلى <input type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} /></label>
          </div>
        ) : null}
        <div className="reports-branch">
          <select aria-label="الفرع" value={scope?.canChooseAll ? branchId : scope?.branchId ?? ""} disabled={!scope?.canChooseAll}
            onChange={(event) => setBranchId(event.target.value)}>
            {!scope || scope.canChooseAll ? <option value="">كل الفروع</option> : null}
            {scope?.branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.nameAr}</option>)}
          </select>
        </div>
        {data ? <ReportExportActions query={query} staffId={staffId} /> : null}
        {loading ? <p role="status" className="reports-filter-status">جارٍ تحميل التقرير…</p> : null}
        {!ready ? <p role="alert" className="reports-filter-status">اختر بداية ونهاية صحيحتين للفترة.</p> : null}
        {ready && current && !data ? <p role="alert" className="reports-filter-status">
          تعذر تحميل التقرير.
          <button type="button" className="secondary" onClick={() => { setResult(null); setRetry((value) => value + 1); }}>إعادة المحاولة</button>
        </p> : null}
      </section>
      <ReportOverview data={data ?? null} />
    </main>
  );
}
