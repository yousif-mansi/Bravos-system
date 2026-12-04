import type { SalesReportOverviewDto } from "@bravos/contracts";
import { Link } from "react-router-dom";
import { ReportSalesChart, reportMoney } from "./ReportSalesChart.tsx";

const count = new Intl.NumberFormat("ar-EG");

const icons = {
  sales: "M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5",
  transactions: "M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6m-6 4h3",
  refunds: "m9 5-5 5 5 5m-5-5h9a5 5 0 0 1 0 10H9",
  units: "M5 9h14l1 11H4L5 9Zm4 2V7a3 3 0 0 1 6 0v4",
} as const;

export function ReportOverview({ data }: { data: SalesReportOverviewDto | null }) {
  return (
    <>
      <dl className="reports-kpis" data-testid="report-summary" aria-label="ملخص المبيعات">
        <Metric icon="sales" label="صافي المبيعات" value={data ? reportMoney(data.netSalesPiasters) : null} />
        <Metric icon="transactions" label="عمليات البيع" value={data ? count.format(data.transactions) : null} />
        <Metric icon="refunds" label="المبالغ المستردة" value={data ? reportMoney(data.refundsPiasters) : null} />
        <Metric icon="units" label="القطع المباعة" value={data ? count.format(data.unitsSold) : null} />
      </dl>

      <div className="reports-grid-row">
        <section className="card reports-panel" aria-labelledby="report-chart-title">
          <h2 id="report-chart-title">حركة المبيعات</h2>
          {data?.chart?.length ? <ReportSalesChart points={data.chart} /> : (
            <p className="reports-empty reports-chart-empty">{data ? "لا توجد حركة مبيعات في هذه الفترة." : "—"}</p>
          )}
        </section>
        <section className="card reports-panel" aria-labelledby="report-branches-title">
          <h2 id="report-branches-title">مبيعات الفروع</h2>
          <div className="reports-table-scroll">
            <table className="reports-table" aria-labelledby="report-branches-title">
              <thead><tr><th scope="col">الفرع</th><th scope="col">العمليات</th><th scope="col">صافي المبيعات</th></tr></thead>
              <tbody>
                {data?.branchSales.length ? data.branchSales.map((branch) => (
                  <tr key={branch.id}>
                    <td>{branch.name}</td><td><bdi>{count.format(branch.transactions)}</bdi></td>
                    <td><bdi>{reportMoney(branch.netSalesPiasters)}</bdi></td>
                  </tr>
                )) : <tr><td colSpan={3} className="reports-empty">{data ? "لا توجد مبيعات في هذه الفترة." : "—"}</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="reports-grid-row">
        <section className="card reports-panel" aria-labelledby="report-products-title">
          <h2 id="report-products-title">المنتجات الأكثر مبيعًا</h2>
          <div className="reports-table-scroll">
            <table className="reports-table" aria-labelledby="report-products-title">
              <thead><tr><th scope="col">المنتج</th><th scope="col">القطع المباعة</th><th scope="col">صافي المبيعات</th></tr></thead>
              <tbody>
                {data?.products.length ? data.products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td><td><bdi>{count.format(product.units)}</bdi></td>
                    <td>{product.netSalesPiasters === null ? <span title="غير متاح">—</span> : <bdi>{reportMoney(product.netSalesPiasters)}</bdi>}</td>
                  </tr>
                )) : <tr><td colSpan={3} className="reports-empty">{data ? "لا توجد منتجات مباعة في هذه الفترة." : "—"}</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        <section className="card reports-panel reports-low-stock" aria-labelledby="report-stock-title">
          <h2 id="report-stock-title">المخزون المنخفض</h2>
          {data?.lowStockCount ? (
            <p className="reports-stock-count"><strong><bdi>{count.format(data.lowStockCount)}</bdi></strong> منتجات بمخزون منخفض</p>
          ) : <p className="reports-empty">{data ? "لا توجد منتجات بمخزون منخفض." : "—"}</p>}
          <Link to="/receiving?tab=low-stock" className="reports-inventory-link">عرض المخزون</Link>
        </section>
      </div>
    </>
  );
}

function Metric({ icon, label, value }: {
  icon: keyof typeof icons; label: string; value: string | null;
}) {
  return (
    <div className={icon === "refunds" ? "reports-refunds" : undefined}>
      <dt>
        <span className="reports-metric-icon" aria-hidden="true">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d={icons[icon]} />
          </svg>
        </span>
        {label}
      </dt>
      <dd><bdi>{value ?? "—"}</bdi></dd>
    </div>
  );
}
