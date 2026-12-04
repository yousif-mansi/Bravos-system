import { useId, useState } from "react";

const chartMoney = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });
const chartAxis = new Intl.NumberFormat("ar-EG", { notation: "compact", maximumFractionDigits: 1 });

export type ReportSalesPoint = {
  key: string;
  label: string;
  netSalesPiasters: number;
};

export function reportMoney(value: number) {
  return `${chartMoney.format(value / 100)} ج.م.`;
}

export function ReportSalesChart({ points }: { points: ReportSalesPoint[] }) {
  const fillId = useId();
  const [selection, setSelection] = useState<number | null>(null);
  const ceiling = Math.max(0, ...points.map((point) => point.netSalesPiasters));
  const floor = Math.min(0, ...points.map((point) => point.netSalesPiasters));
  const maximum = ceiling === floor ? floor + 100 : ceiling;
  const yOf = (value: number) => 12 + 156 * (maximum - value) / (maximum - floor);
  const xOf = (index: number) => points.length === 1 ? 500 : 1000 - index * 1000 / (points.length - 1);
  const ticks = [maximum, (maximum + floor) / 2, floor];
  const coordinates = points.map((point, index) => `${xOf(index)},${yOf(point.netSalesPiasters)}`).join(" ");
  const labelCount = Math.min(points.length, 6);
  const labelIndices = Array.from({ length: labelCount }, (_, index) =>
    Math.round(index * (points.length - 1) / Math.max(1, labelCount - 1)));
  const selected = selection === null ? undefined : points[selection];

  return (
    <div className="reports-chart">
      <div className="reports-chart-values" aria-hidden="true">
        {ticks.map((value) => <bdi key={value} style={{ insetBlockStart: `${yOf(value) / 1.8}%` }}>{chartAxis.format(value / 100)}</bdi>)}
      </div>
      <div className="reports-chart-main">
        <svg className="reports-chart-plot" viewBox="0 0 1000 180" preserveAspectRatio="none" aria-hidden="true"
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const offset = Math.max(0, Math.min(1, (bounds.right - event.clientX) / bounds.width));
            setSelection(Math.round(offset * (points.length - 1)));
          }}
          onPointerLeave={() => setSelection(null)}>
          <defs>
            <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity=".27" />
              <stop offset="100%" stopColor="currentColor" stopOpacity=".04" />
            </linearGradient>
          </defs>
          {ticks.map((value) => <line key={value} className="reports-chart-rule" x1="0" x2="1000" y1={yOf(value)} y2={yOf(value)} />)}
          {floor < 0 && maximum > 0 ? <line className="reports-chart-rule" x1="0" x2="1000" y1={yOf(0)} y2={yOf(0)} /> : null}
          {points.length > 1 ? <>
            <polygon points={`${xOf(0)},${yOf(0)} ${coordinates} ${xOf(points.length - 1)},${yOf(0)}`} fill={`url(#${fillId})`} />
            <polyline points={coordinates} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </> : null}
          {points.length === 1 || (selected && selection !== null) ? (
            <ellipse className="reports-chart-point" cx={xOf(selection ?? 0)}
              cy={yOf((selected ?? points[0])!.netSalesPiasters)} rx="7" ry="4" />
          ) : null}
        </svg>
        <div className="reports-chart-labels" aria-hidden="true">
          {labelIndices.map((index) => {
            const point = points[index]!;
            return <bdi key={point.key} style={{ insetInlineStart: `${(1000 - xOf(index)) / 10}%` }}>{point.label}</bdi>;
          })}
        </div>
        {selected ? <output className="reports-chart-reading" aria-hidden="true"><bdi>{selected.label}</bdi> · <bdi>{reportMoney(selected.netSalesPiasters)}</bdi></output> : null}
        <ul className="sr-only" aria-label="قيم صافي المبيعات">
          {points.map((point) => <li key={point.key}><bdi>{point.label}</bdi> <bdi>{reportMoney(point.netSalesPiasters)}</bdi></li>)}
        </ul>
      </div>
    </div>
  );
}
