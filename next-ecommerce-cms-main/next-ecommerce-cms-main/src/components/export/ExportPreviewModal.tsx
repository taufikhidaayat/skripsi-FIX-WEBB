"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { FaTimes } from "react-icons/fa";
import { FiDownload, FiFileText, FiSearch, FiAlertCircle } from "react-icons/fi";
import { ExcelColumn, downloadExcel, formatForPreview } from "@/utils/excel/exportExcel";

type ExportPreviewModalProps<T> = {
  isOpen: boolean;
  onClose: () => void;
  /** Nama entitas untuk judul, mis. "Produk" / "Distributor". */
  entity: string;
  columns: ExcelColumn<T>[];
  /** Ambil semua baris yang akan diekspor (sudah ikut filter aktif). */
  fetchAll: () => Promise<T[]>;
  /** Prefix nama file, mis. "produk" -> produk_2026-06-13.xlsx */
  fileNamePrefix: string;
  /** Nama sheet di Excel, mis. "Produk". */
  sheetName: string;
  /** Kata kunci pencarian aktif (untuk badge info). */
  searchTerm?: string;
};

const PREVIEW_LIMIT = 100; // baris yang ditampilkan di preview (download tetap semua)

export default function ExportPreviewModal<T>({
  isOpen,
  onClose,
  entity,
  columns,
  fetchAll,
  fileNamePrefix,
  sheetName,
  searchTerm,
}: ExportPreviewModalProps<T>) {
  const t = useTranslations("exportModal");

  const [mounted, setMounted] = useState(false);
  const [rows, setRows] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const data = await fetchAll();
      setRows(data);
    } catch {
      setIsError(true);
      setRows([]);
    } finally {
      setIsLoading(false);
    }
  }, [fetchAll]);

  useEffect(() => {
    if (isOpen) loadAll();
    else {
      setRows([]);
      setIsError(false);
    }
  }, [isOpen, loadAll]);

  const handleDownload = () => {
    if (!rows.length) return;
    setIsDownloading(true);
    // beri jeda micro-task agar spinner sempat render sebelum proses sinkron
    setTimeout(() => {
      try {
        downloadExcel({ rows, columns, sheetName, fileNamePrefix });
      } finally {
        setIsDownloading(false);
      }
    }, 50);
  };

  if (!isOpen || !mounted) return null;

  const previewRows = rows.slice(0, PREVIEW_LIMIT);
  const hasMore = rows.length > PREVIEW_LIMIT;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="relative mx-auto w-full max-w-6xl rounded-2xl bg-white p-7 shadow-xl">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
          aria-label="Close"
        >
          <FaTimes size={20} />
        </button>

        {/* Header */}
        <div className="mb-5 flex items-center gap-3 border-b pb-4 pr-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
            <FiFileText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800">{t("title", { entity })}</h2>
            <p className="text-xs text-gray-500">{t("subtitle")}</p>
          </div>
        </div>

        {/* Info bar */}
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-100">
            {rows.length} {t("rowsLabel")}
          </span>
          {searchTerm ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-700 ring-1 ring-amber-100">
              <FiSearch className="h-3 w-3" />
              {t("filterActive")}: &ldquo;{searchTerm}&rdquo;
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 font-medium text-gray-500">
              {t("allData")}
            </span>
          )}
        </div>

        {/* Excel-like preview */}
        <div className="max-h-[55vh] overflow-auto rounded-xl border border-gray-200">
          {isLoading ? (
            <div className="flex h-48 flex-col items-center justify-center gap-3 text-gray-400">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
              <p className="text-sm">{t("loading")}</p>
            </div>
          ) : isError ? (
            <div className="flex h-48 flex-col items-center justify-center gap-2 text-rose-500">
              <FiAlertCircle className="h-7 w-7" />
              <p className="text-sm">{t("error")}</p>
              <button
                onClick={loadAll}
                className="mt-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
              >
                {t("retry")}
              </button>
            </div>
          ) : rows.length === 0 ? (
            <div className="flex h-48 items-center justify-center text-sm text-gray-400">
              {t("empty")}
            </div>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead className="sticky top-0 z-10">
                <tr>
                  <th className="border-b border-emerald-800/30 bg-emerald-700 px-3 py-2.5 text-left font-semibold text-white">
                    #
                  </th>
                  {columns.map((col, ci) => (
                    <th
                      key={ci}
                      className={`whitespace-nowrap border-b border-emerald-800/30 bg-emerald-700 px-3 py-2.5 font-semibold text-white ${
                        col.type === "number" ? "text-right" : "text-left"
                      }`}
                    >
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/70"}>
                    <td className="border-b border-gray-100 px-3 py-2 text-gray-400">{i + 1}</td>
                    {columns.map((col, ci) => {
                      const isNum = col.type === "number";
                      return (
                        <td
                          key={ci}
                          className={`whitespace-nowrap border-b border-gray-100 px-3 py-2 ${
                            isNum
                              ? "text-right font-medium tabular-nums text-gray-800"
                              : "text-gray-700"
                          }`}
                        >
                          {formatForPreview(col, row)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {hasMore && !isLoading && !isError && (
          <p className="mt-2 text-center text-xs italic text-gray-400">
            {t("previewNote", { shown: PREVIEW_LIMIT, total: rows.length })}
          </p>
        )}

        {/* Footer */}
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            {t("close")}
          </button>
          <button
            onClick={handleDownload}
            disabled={isLoading || isError || rows.length === 0 || isDownloading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-emerald-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDownloading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                {t("downloading")}
              </>
            ) : (
              <>
                <FiDownload className="h-4 w-4" />
                {t("download")}
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
