import type { SalesReportOverviewDto, SalesReportQuery } from "@bravos/contracts";
import { request } from "./api.ts";

export function salesReportSearchParams(query: SalesReportQuery) {
  const search = new URLSearchParams({ period: query.period });
  if (query.branchId) search.set("branchId", query.branchId);
  if (query.period === "custom") {
    search.set("from", query.from);
    search.set("to", query.to);
  }
  return search;
}

export function getSalesReport(query: SalesReportQuery, signal: AbortSignal) {
  return request<SalesReportOverviewDto>(`/api/internal/reports/overview?${salesReportSearchParams(query)}`, {
    signal, cache: "no-store",
  });
}
