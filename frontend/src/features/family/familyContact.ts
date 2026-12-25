import { useSyncExternalStore } from 'react';
import * as z from 'zod/mini';

import { readPhoneNumber } from '@/features/scanner/phoneNumber';

const STORAGE_KEY = 'linksentry.family';
export const LONGEST_NAME = 40;

const contactSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(1), z.maxLength(LONGEST_NAME)),
  /** As it is dialled: digits, with a plus sign in front of a foreign one. */
  number: z.string().check(z.regex(/^\+?\d{7,15}$/)),
});

/** Who to ask before trusting a stranger. It is kept on this device and never sent anywhere. */
export type FamilyContact = z.infer<typeof contactSchema>;

const listeners = new Set<() => void>();
/** What a page keeps when the browser blocks storage. */
let unsaved: string | null = null;
let lastRead: { readonly raw: string | null; readonly contact: FamilyContact | null } | null = null;

function stored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return unsaved;
  }
}

function read(): FamilyContact | null {
  const raw = stored();
  // The same object for the same text, or React would render without end.
  if (lastRead?.raw !== raw) {
    let contact = null;
    try {
      contact = raw === null ? null : contactSchema.parse(JSON.parse(raw));
    } catch {
      // Written by hand or by another version: as good as empty.
    }
    lastRead = { raw, contact };
  }
  return lastRead.contact;
}

function write(raw: string | null) {
  unsaved = raw;
  try {
    if (raw === null) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, raw);
    }
  } catch {
    // Storage is blocked; the contact then lasts as long as the page.
  }
  listeners.forEach((listener) => listener());
}

/**
 * The number somebody can be called at, or `null` for anything else: a hotline or an emergency number
 * is not a relative, and an account number cannot be dialled.
 */
export function dialledNumber(written: string): string | null {
  const phone = readPhoneNumber(written);
  return phone !== null && ['mobile', 'landline', 'foreign'].includes(phone.kind)
    ? phone.number.replace(/[^\d+]/g, '')
    : null;
}

export function saveFamilyContact(contact: FamilyContact) {
  write(JSON.stringify(contact));
}

export function forgetFamilyContact() {
  write(null);
}

export function useFamilyContact(): FamilyContact | null {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    window.addEventListener('storage', listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', listener);
    };
  }, read);
}
