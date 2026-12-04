import type { BranchDto, SalesReportOverviewDto } from "@bravos/contracts";
import { checkedAdd, checkedSubtract, checkedSum } from "./arithmetic.ts";
import { addDays, addMonths, cairoDateAt, type SalesReportWindow } from "./period.ts";

type ProductLine = { id: string; name: string; quantity: number; paidPiasters: number | null };
type ProductRow = SalesReportOverviewDto["products"][number];
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const hourLabel = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const dayLabel = new Intl.DateTimeFormat("ar-EG", { timeZone: "UTC", day: "numeric", month: "short" });
const weekLabel = new Intl.DateTimeFormat("ar-EG", { timeZone: "UTC", weekday: "short" });
const monthLabel = new Intl.DateTimeFormat("ar-EG", { timeZone: "UTC", month: "short", year: "numeric" });

export function createSalesOverview(window: SalesReportWindow, branches: BranchDto[]) {
  const branchSales = new Map(branches.map(({ id, nameAr }) => [id, { id, name: nameAr, transactions: 0, netSalesPiasters: 0 }]));
  const products = new Map<string, ProductRow>();
  const timeline = createTimeline(window);
  let transactions = 0;
  let netSalesPiasters = 0;
  let active = false;

  function product(line: ProductLine) {
    let current = products.get(line.id);
    if (!current) {
      current = { id: line.id, name: line.name, units: 0, netSalesPiasters: 0 };
      products.set(line.id, current);
    }
    return current;
  }

  function record(input: { kind: "sale" | "reversal" | "return"; branchId: string; at: string; amount: number; lines: ProductLine[] }) {
    const branch = branchSales.get(input.branchId);
    if (!branch) return;
    active = true;
    const sign = input.kind === "sale" ? 1 : -1;
    branch.netSalesPiasters = checkedAdd(branch.netSalesPiasters, sign * input.amount);
    netSalesPiasters = checkedAdd(netSalesPiasters, sign * input.amount);
    timeline.add(input.at, sign * input.amount);
    if (input.kind === "sale") {
      branch.transactions = checkedAdd(branch.transactions, 1);
      transactions = checkedAdd(transactions, 1);
    }
    const grouped = new Map<string, ProductLine>();
    for (const line of input.lines) {
      if (line.quantity === 0 && line.paidPiasters === 0) continue;
      const prior = grouped.get(line.id);
      grouped.set(line.id, prior ? { ...prior, quantity: checkedAdd(prior.quantity, line.quantity),
        paidPiasters: prior.paidPiasters === null || line.paidPiasters === null
          ? null : checkedAdd(prior.paidPiasters, line.paidPiasters) } : line);
    }
    const groups = [...grouped.values()];
    const refundAmounts = input.kind === "return" ? distributeRefund(input.amount, groups) : null;
    for (const line of groups) {
      const row = product(line);
      const amount = refundAmounts ? refundAmounts.get(line.id) ?? null : line.paidPiasters;
      row.units = checkedAdd(row.units, sign * line.quantity);
      row.netSalesPiasters = row.netSalesPiasters === null || amount === null
        ? null : checkedAdd(row.netSalesPiasters, sign * amount);
    }
  }

  function result() {
    return {
      transactions, netSalesPiasters,
      chart: active ? timeline.points : [],
      unitsSold: checkedSum(products.values(), (row) => row.units),
      branchSales: [...branchSales.values()],
      products: [...products.values()].filter((row) => row.units > 0)
        .sort((a, b) => b.units - a.units || a.name.localeCompare(b.name, "ar") || a.id.localeCompare(b.id)).slice(0, 5),
    };
  }
  return { record, result };
}

function distributeRefund(amount: number, lines: ProductLine[]): Map<string, number> {
  if (amount === 0) return new Map(lines.map((line) => [line.id, 0]));
  if (lines.length === 1) return new Map([[lines[0]!.id, amount]]);
  // Several free products or a quantity correction without paid values cannot be weighted.
  if (lines.some((line) => line.paidPiasters === null)) return new Map();
  const paid = checkedSum(lines, (line) => line.paidPiasters!);
  if (paid === 0) return new Map();
  const denominator = BigInt(paid);
  const shares = lines.map((line) => {
    const numerator = BigInt(line.paidPiasters!) * BigInt(amount);
    return { id: line.id, value: Number(numerator / denominator), remainder: numerator % denominator };
  });
  const remaining = checkedSubtract(amount, checkedSum(shares, (line) => line.value));
  shares.sort((a, b) => a.remainder === b.remainder ? a.id.localeCompare(b.id) : a.remainder > b.remainder ? -1 : 1);
  return new Map(shares.map((line, index) => [line.id, line.value + (index < remaining ? 1 : 0)]));
}

function createTimeline(window: SalesReportWindow) {
  const { fromCairoDate, toCairoDateInclusive, kind } = window;
  const days = (Date.parse(toCairoDateInclusive) - Date.parse(fromCairoDate)) / DAY_MS + 1;
  const granularity = kind === "today" || (kind === "custom" && days === 1) ? "hour"
    : kind === "year" || days > 62 ? days > 730 ? "year" : "month" : "day";
  const keyOf = (day: string) => granularity === "year" ? day.slice(0, 4) : granularity === "month" ? day.slice(0, 7) : day;
  const points: SalesReportOverviewDto["chart"] = [];
  if (granularity === "hour") {
    for (let ms = window.from.getTime(); ms < window.to.getTime(); ms += HOUR_MS) {
      const instant = new Date(ms);
      points.push({ key: instant.toISOString(), label: hourLabel.format(instant), netSalesPiasters: 0 });
    }
    const repeated = new Set(points.filter((point, index) => points.findIndex((other) => other.label === point.label) !== index).map((point) => point.label));
    const zone = new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", timeZoneName: "shortOffset" });
    for (const point of points) if (repeated.has(point.label)) {
      point.label += ` (${zone.formatToParts(new Date(point.key)).find((part) => part.type === "timeZoneName")?.value ?? ""})`;
    }
  } else {
    const first = granularity === "year" ? `${fromCairoDate.slice(0, 4)}-01-01`
      : granularity === "month" ? `${fromCairoDate.slice(0, 7)}-01` : fromCairoDate;
    const next = granularity === "year" ? (day: string) => addMonths(day, 12)
      : granularity === "month" ? (day: string) => addMonths(day, 1) : (day: string) => addDays(day, 1);
    const formatter = granularity === "month" ? monthLabel : kind === "week" ? weekLabel : dayLabel;
    for (let day = first; Date.parse(day) <= Date.parse(toCairoDateInclusive); day = next(day)) {
      points.push({ key: keyOf(day), label: granularity === "year" ? keyOf(day) : formatter.format(new Date(day)), netSalesPiasters: 0 });
    }
  }
  const byKey = new Map(points.map((point) => [point.key, point]));
  function add(iso: string, value: number) {
    const at = new Date(iso);
    const key = granularity === "hour"
      ? new Date(window.from.getTime() + Math.floor((at.getTime() - window.from.getTime()) / HOUR_MS) * HOUR_MS).toISOString()
      : keyOf(cairoDateAt(at));
    const point = byKey.get(key);
    if (point) point.netSalesPiasters = checkedAdd(point.netSalesPiasters, value);
  }
  return { points, add };
}
