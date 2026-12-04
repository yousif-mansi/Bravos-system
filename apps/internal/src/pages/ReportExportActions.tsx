import { useEffect, useRef, useState } from "react";
import { accountGeneration } from "../account-session.ts";
import type { SalesReportQuery } from "@bravos/contracts";
import { ApiError } from "../api.ts";
import {
  getSalesReportExport,
  type ReportExportFormat,
} from "../report-export.ts";

export function ReportExportActions({ query, staffId }: { query: SalesReportQuery; staffId: string }) {
  const [downloading, setDownloading] = useState<ReportExportFormat | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const active = useRef<AbortController | null>(null);
  const currentStaffId = useRef(staffId);
  currentStaffId.current = staffId;

  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    active.current?.abort();
    active.current = null;
    setDownloading(null);
    setError("");
    setNotice("");
  }, [staffId]);

  async function download(format: ReportExportFormat) {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    const generation = accountGeneration();
    const stillCurrent = () => !controller.signal.aborted
      && accountGeneration() === generation
      && currentStaffId.current === staffId;
    setDownloading(format);
    setError("");
    setNotice("");
    try {
      const file = await getSalesReportExport(format, query, controller.signal);
      if (!stillCurrent()) return;
      triggerDownload(file);
      if (stillCurrent()) setNotice(format === "pdf" ? "بدأ تنزيل تقرير PDF." : "بدأ تنزيل تقرير Excel.");
    } catch (caught: unknown) {
      if (!stillCurrent() || (caught instanceof DOMException && caught.name === "AbortError")) return;
      setError(caught instanceof ApiError ? caught.messageAr : "تعذر تنزيل ملف التقرير. حاول مرة أخرى.");
    } finally {
      if (active.current === controller) active.current = null;
      if (stillCurrent()) setDownloading(null);
    }
  }

  return (
    <div className="reports-export">
      <details>
        <summary className="reports-export-toggle">تصدير</summary>
        <div className="reports-export-options">
          <button type="button" className="secondary" disabled={downloading !== null} onClick={() => void download("pdf")}>
            {downloading === "pdf" ? "جارٍ تجهيز PDF…" : "تنزيل PDF"}
          </button>
          <button type="button" className="secondary" disabled={downloading !== null} onClick={() => void download("xlsx")}>
            {downloading === "xlsx" ? "جارٍ تجهيز Excel…" : "تنزيل Excel"}
          </button>
        </div>
      </details>
      {error ? <p className="reports-export-feedback" role="alert">{error}</p> : null}
      {notice ? <p className="sr-only" role="status">{notice}</p> : null}
    </div>
  );
}

function triggerDownload(file: { blob: Blob; fileName: string }) {
  const url = URL.createObjectURL(file.blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = file.fileName;
  anchor.hidden = true;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
