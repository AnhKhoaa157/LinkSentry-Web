import type { ScanData } from '@/features/scanner/schemas/scanResponse';
import type { NormalizedApiError } from '@/lib/api/errors';

/** Stop a queue after service-wide failures; URL validation remains item-scoped. */
export function shouldStopBatchAfter(error: NormalizedApiError): boolean {
  return error.code !== 'INVALID_URL' && error.code !== 'VALIDATION_ERROR';
}

export interface BatchScanCsvHeaders {
  readonly input: string;
  readonly riskLevel: string;
  readonly score: string;
  readonly findings: string;
  readonly analyzedAt: string;
}

/** Builds a spreadsheet-safe report from backend-redacted result values only. */
export function buildBatchScanCsv(results: readonly ScanData[], headers: BatchScanCsvHeaders): string {
  const rows: (readonly (string | number)[])[] = [
    [headers.input, headers.riskLevel, headers.score, headers.findings, headers.analyzedAt],
    ...results.map((data) => [data.input, data.riskLevel, data.score, data.findings.length, data.analyzedAt]),
  ];

  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
}

function csvCell(value: string | number): string {
  const text = String(value);
  const spreadsheetSafe = /^[=+\-@]/.test(text.trimStart()) ? "'" + text : text;
  return '"' + spreadsheetSafe.replace(/"/g, '""') + '"';
}
