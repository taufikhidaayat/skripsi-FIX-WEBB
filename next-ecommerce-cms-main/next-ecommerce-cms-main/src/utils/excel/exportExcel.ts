import * as XLSX from "xlsx-js-style";
import { FetchParams } from "@/types/fetchParams";

/**
 * Definisi satu kolom export. Generik untuk semua modul (produk, distributor,
 * order, dst). `value` mengambil nilai mentah dari satu baris data.
 */
export type ExcelColumn<T> = {
  /** Judul kolom di header Excel & preview (mis. "Nama Barang"). */
  header: string;
  type: "text" | "number" | "date";
  /** Lebar kolom Excel (karakter). */
  width: number;
  /** Ambil nilai mentah dari satu baris. */
  value: (row: T) => string | number | null | undefined;
  /** Format angka kustom untuk Excel (default "#,##0"). Contoh "0" untuk integer. */
  numFmt?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

export const toNumber = (value: unknown): number => {
  const n = typeof value === "number" ? value : parseFloat(String(value ?? ""));
  return Number.isFinite(n) ? n : 0;
};

export const toText = (value: unknown): string => {
  const s = (value ?? "").toString().trim();
  return s.length ? s : "-";
};

export const formatDate = (value: unknown): string => {
  if (!value) return "-";
  const d = new Date(value as string);
  if (Number.isNaN(d.getTime())) return "-";
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

/** Nilai untuk ditampilkan di preview (string siap render). */
export const formatForPreview = <T,>(col: ExcelColumn<T>, row: T): string => {
  const raw = col.value(row);
  if (col.type === "number") return toNumber(raw).toLocaleString("id-ID");
  if (col.type === "date") return formatDate(raw);
  return toText(raw);
};

/** Nilai mentah untuk sel Excel (number tetap number, lainnya string). */
const cellValue = <T,>(col: ExcelColumn<T>, row: T): string | number => {
  const raw = col.value(row);
  if (col.type === "number") return toNumber(raw);
  if (col.type === "date") return formatDate(raw);
  return toText(raw);
};

/** Nama file: {prefix}_YYYY-MM-DD.xlsx */
const buildFileName = (prefix: string): string => {
  const d = new Date();
  return `${prefix}_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.xlsx`;
};

const HEADER_STYLE = {
  font: { bold: true, color: { rgb: "FFFFFFFF" }, sz: 11 },
  fill: { fgColor: { rgb: "FF047857" } }, // emerald-700
  alignment: { horizontal: "center", vertical: "center", wrapText: true },
  border: {
    top: { style: "thin", color: { rgb: "FF065F46" } },
    bottom: { style: "thin", color: { rgb: "FF065F46" } },
    left: { style: "thin", color: { rgb: "FF065F46" } },
    right: { style: "thin", color: { rgb: "FF065F46" } },
  },
};

const cellBorder = {
  top: { style: "thin", color: { rgb: "FFE2E8F0" } },
  bottom: { style: "thin", color: { rgb: "FFE2E8F0" } },
  left: { style: "thin", color: { rgb: "FFE2E8F0" } },
  right: { style: "thin", color: { rgb: "FFE2E8F0" } },
};

/**
 * Bangun & unduh file Excel dengan styling rapi: header emerald tebal,
 * zebra rows, angka format ribuan, lebar kolom otomatis, auto-filter.
 */
export const downloadExcel = <T,>({
  rows,
  columns,
  sheetName,
  fileNamePrefix,
}: {
  rows: T[];
  columns: ExcelColumn<T>[];
  sheetName: string;
  fileNamePrefix: string;
}): void => {
  const aoa: (string | number)[][] = [
    columns.map((c) => c.header),
    ...rows.map((row) => columns.map((c) => cellValue(c, row))),
  ];

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  const colCount = columns.length;
  const rowCount = rows.length;

  ws["!cols"] = columns.map((c) => ({ wch: c.width }));
  ws["!rows"] = [{ hpt: 22 }];
  ws["!autofilter"] = {
    ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: rowCount, c: colCount - 1 } }),
  };

  for (let r = 0; r <= rowCount; r++) {
    for (let c = 0; c < colCount; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      const cell = ws[addr];
      if (!cell) continue;

      if (r === 0) {
        cell.s = HEADER_STYLE;
        continue;
      }

      const col = columns[c];
      const isZebra = r % 2 === 0;
      cell.s = {
        alignment: {
          horizontal: col.type === "number" ? "right" : "left",
          vertical: "center",
        },
        fill: { fgColor: { rgb: isZebra ? "FFF8FAFC" : "FFFFFFFF" } },
        border: cellBorder,
      };

      if (col.type === "number") {
        cell.t = "n";
        cell.z = col.numFmt ?? "#,##0";
      }
    }
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, buildFileName(fileNamePrefix));
};

/**
 * Ambil SEMUA baris yang cocok dengan filter (loop seluruh halaman).
 * `fetchPage` adalah service list modul (mis. fetchProducts/fetchDistributors).
 */
export async function fetchAllPaginated<T, P extends object = FetchParams>(
  fetchPage: (params: P) => Promise<{ data: { data: T[]; meta: { totalPages: number } } }>,
  baseParams: P,
  pageSize = 1000
): Promise<T[]> {
  const first = await fetchPage({ ...baseParams, page: 1, limit: pageSize });
  let all = first.data.data || [];
  const totalPages = first.data.meta.totalPages || 1;

  if (totalPages > 1) {
    const requests = [];
    for (let p = 2; p <= totalPages; p++) {
      requests.push(fetchPage({ ...baseParams, page: p, limit: pageSize }));
    }
    const results = await Promise.all(requests);
    results.forEach((res) => {
      all = all.concat(res.data.data || []);
    });
  }

  return all;
}
