import { useSyncExternalStore } from 'react';
import * as z from 'zod/mini';

import { riskLevelSchema, type ScanData } from '@/features/scanner/schemas/scanResponse';

const STORAGE_KEY = 'linksentry.recent';
const LIMIT = 10;

const recentCheckSchema = z.object({
  /** With the subdomains: on a site such as sites.google.com the pages belong to strangers. */
  domain: z.string().check(z.maxLength(253)),
  score: z.number(),
  riskLevel: riskLevelSchema,
  checkedAt: z.iso.datetime({ offset: true }),
});

/** What this device remembers of a check: never the link, which may hold a name or a password. */
export type RecentCheck = z.infer<typeof recentCheckSchema>;

const NONE: readonly RecentCheck[] = [];
const listeners = new Set<() => void>();
let lastRead: { readonly raw: string | null; readonly checks: readonly RecentCheck[] } | null = null;

function read(): readonly RecentCheck[] {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return NONE;
  }
  // The same list for the same text, or React would render without end.
  if (lastRead?.raw !== raw) {
    let checks = NONE;
    try {
      checks = z.array(recentCheckSchema).parse(JSON.parse(raw ?? '[]'));
    } catch {
      // Written by hand or by another version: as good as empty.
    }
    lastRead = { raw, checks };
  }
  return lastRead.checks;
}

function write(checks: readonly RecentCheck[]) {
  try {
    if (checks.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checks));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage is blocked or full; the list is only a convenience.
  }
  listeners.forEach((listener) => listener());
}

/** Leaves out what the server keeps, which the history of a license shows. */
export function rememberChecks(results: readonly ScanData[]) {
  const added = results
    .filter(({ scanId }) => scanId === null)
    .map(({ normalized, score, riskLevel, analyzedAt }) => ({
      domain: normalized.asciiHost,
      score,
      riskLevel,
      checkedAt: analyzedAt,
    }))
    // Of two links to one site, the worse one.
    .sort((one, other) => other.score - one.score)
    .filter(({ domain }, index, all) => all.findIndex((check) => check.domain === domain) === index);
  if (added.length === 0) {
    return;
  }
  const isAdded = new Set(added.map(({ domain }) => domain));
  write([...added, ...read().filter(({ domain }) => !isAdded.has(domain))].slice(0, LIMIT));
}

export function forgetChecks() {
  write(NONE);
}

export function useRecentChecks(): readonly RecentCheck[] {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    window.addEventListener('storage', listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', listener);
    };
  }, read);
}
