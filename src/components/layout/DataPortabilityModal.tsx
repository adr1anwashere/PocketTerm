"use client";

import * as React from "react";
import { Download, FileSpreadsheet, Upload, X } from "lucide-react";
import {
  exportBudgetToCsv,
  exportStateToJson,
  parseImportedJson,
} from "@/engine";
import { usePocketTerm } from "@/store/PocketTermContext";
import { StatusIcon } from "@/components/shared/StatusBadge";

interface DataPortabilityModalProps {
  open: boolean;
  onClose: () => void;
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function DataPortabilityModal({
  open,
  onClose,
}: DataPortabilityModalProps) {
  const { state, replaceState } = usePocketTerm();
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = React.useState<{
    kind: "on_track" | "at_risk";
    message: string;
  } | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const dateStamp = new Date().toISOString().slice(0, 10);

  const handleExportJson = () => {
    const json = exportStateToJson(state);
    triggerDownload(
      `pocketterm-backup-${state.currency.toLowerCase()}-${dateStamp}.json`,
      json,
      "application/json"
    );
    setFeedback({
      kind: "on_track",
      message: "Downloaded your PocketTerm JSON backup.",
    });
  };

  const handleExportCsv = () => {
    const csv = exportBudgetToCsv(state);
    triggerDownload(
      `pocketterm-summary-${state.currency.toLowerCase()}-${dateStamp}.csv`,
      csv,
      "text/csv;charset=utf-8"
    );
    setFeedback({
      kind: "on_track",
      message: "Exported your budget & semester events as CSV.",
    });
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = parseImportedJson(text);
      if (!result.ok) {
        setFeedback({ kind: "at_risk", message: result.error });
        return;
      }
      replaceState(result.state);
      setFeedback({
        kind: "on_track",
        message: `Restored backup (${result.state.currency}) successfully.`,
      });
    } catch {
      setFeedback({
        kind: "at_risk",
        message: "Could not read the selected file.",
      });
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="data-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(23, 20, 15, 0.55)" }}
      onClick={onClose}
    >
      <div
        className="w-card w-full max-w-md p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="data-modal-title"
              className="font-display text-xl font-semibold"
            >
              Export &amp; Backup Data
            </h2>
            <p
              className="text-[13px] mt-1"
              style={{ color: "var(--text-muted)" }}
            >
              Your data stays 100% local in your browser. Back it up anytime or
              export to a spreadsheet.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 border transition-colors hover:border-[var(--good)]"
            style={{
              background: "var(--surface-subtle)",
              borderColor: "var(--border)",
              color: "var(--text-muted)",
            }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="w-full p-3.5 flex items-center justify-between gap-3 border text-left transition-colors hover:border-[var(--good)]"
            style={{
              borderRadius: "16px",
              background: "var(--surface-subtle)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex items-center gap-3">
              <Download
                className="h-4 w-4 shrink-0"
                style={{ color: "var(--good)" }}
                aria-hidden="true"
              />
              <div>
                <div className="text-[14px] font-semibold">
                  Download JSON Backup
                </div>
                <div
                  className="text-[13px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  Full snapshot you can re-import later
                </div>
              </div>
            </div>
            <span
              className="text-[12px] font-semibold rounded-full px-2.5 py-0.5"
              style={{ background: "var(--surface)", color: "var(--good)" }}
            >
              .json
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="w-full p-3.5 flex items-center justify-between gap-3 border text-left transition-colors hover:border-[var(--good)]"
            style={{
              borderRadius: "16px",
              background: "var(--surface-subtle)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex items-center gap-3">
              <FileSpreadsheet
                className="h-4 w-4 shrink-0"
                style={{ color: "var(--good)" }}
                aria-hidden="true"
              />
              <div>
                <div className="text-[14px] font-semibold">
                  Export Spreadsheet Summary
                </div>
                <div
                  className="text-[13px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  Monthly budget + 16-week events for Excel or Sheets
                </div>
              </div>
            </div>
            <span
              className="text-[12px] font-semibold rounded-full px-2.5 py-0.5"
              style={{ background: "var(--surface)", color: "var(--text-muted)" }}
            >
              .csv
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileSelected}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full p-3.5 flex items-center justify-between gap-3 border text-left transition-colors hover:border-[var(--good)]"
            style={{
              borderRadius: "16px",
              background: "var(--bg)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex items-center gap-3">
              <Upload
                className="h-4 w-4 shrink-0"
                style={{ color: "var(--text-muted)" }}
                aria-hidden="true"
              />
              <div>
                <div className="text-[14px] font-semibold">
                  Import JSON Backup
                </div>
                <div
                  className="text-[13px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  Restore a previously exported PocketTerm file
                </div>
              </div>
            </div>
          </button>
        </div>

        {feedback && (
          <div
            className="p-3.5 text-[13px] font-medium flex items-start gap-2 border"
            style={{
              borderRadius: "14px",
              background:
                feedback.kind === "on_track"
                  ? "var(--good-tint)"
                  : "var(--risk-tint)",
              color:
                feedback.kind === "on_track"
                  ? "var(--good)"
                  : "var(--risk-text)",
              borderColor:
                feedback.kind === "on_track" ? "var(--border)" : "var(--risk)",
            }}
          >
            <StatusIcon
              status={feedback.kind}
              className="h-4 w-4 mt-0.5 shrink-0"
            />
            <span>{feedback.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
