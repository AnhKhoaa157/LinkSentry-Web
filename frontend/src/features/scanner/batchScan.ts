import type { ScanData } from '@/features/scanner/schemas/scanResponse';
import { findLinks } from '@/features/scanner/findLinks';
import { scanRequestSchema } from '@/features/scanner/schemas/scanRequest';
import type { NormalizedApiError } from '@/lib/api/errors';

export interface ParsedBatchScanLine {
  /** Position in the list; a line can hold several links. */
  readonly id: number;
  readonly lineNumber: number;
  readonly url: string | null;
  readonly validationMessage: string | null;
}

export type BatchScanInputError = 'empty' | 'tooMany';

export interface ParsedBatchScanInput {
  readonly lines: readonly ParsedBatchScanLine[];
  readonly error: BatchScanInputError | null;
}

/**
 * Finds the links on each line, so that a list may also hold bare domains or a whole message. A
 * line without one is reported, unless it is a sentence next to lines that do hold links.
 */
export function parseBatchScanInput(value: string, limit: number): ParsedBatchScanInput {
  const found = value
    .split(/\r\n|\n|\r/)
    .map((line, index) => ({ lineNumber: index + 1, text: line.trim(), links: findLinks(line) }))
    .filter(({ text }) => text.length > 0);
  const hasLinks = found.some(({ links }) => links.length > 0);
  const nonEmptyLines = found
    .filter(({ text, links }) => links.length > 0 || !hasLinks || !/\s/.test(text))
    .flatMap(({ lineNumber, text, links }) =>
      (links.length > 0 ? links : [text]).map((url) => ({ lineNumber, url })),
    );

  if (nonEmptyLines.length === 0) {
    return { lines: [], error: 'empty' };
  }
  if (nonEmptyLines.length > limit) {
    return { lines: [], error: 'tooMany' };
  }

  return {
    error: null,
    lines: nonEmptyLines.map(({ lineNumber, url }, id) => {
      const parsed = scanRequestSchema.safeParse({ url });
      return parsed.success
        ? { id, lineNumber, url: parsed.data.url, validationMessage: null }
        : {
            id,
            lineNumber,
            url: null,
            validationMessage: parsed.error.issues[0]?.message ?? 'validation.generic',
          };
    }),
  };
}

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
