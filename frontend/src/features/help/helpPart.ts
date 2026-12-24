import type { MessageSign } from '@/features/scanner/messageSigns';

/** The part of the help page for someone who did what a message asks, the most urgent first. */
const HELP_PARTS = [
  ['app', '/help#installed'],
  ['forward', '/help#sim'],
  ['scan', '/help#account'],
  ['secret', '/help#typed'],
  ['papers', '/help#identity'],
  ['login', '/help#typed'],
  ['pay', '/help#paid'],
] as const satisfies ReadonlyArray<readonly [MessageSign, string]>;

export type HelpPath = '/help' | (typeof HELP_PARTS)[number][1];

export function helpPath(signs: readonly MessageSign[]): HelpPath {
  return HELP_PARTS.find(([sign]) => signs.includes(sign))?.[1] ?? '/help';
}
