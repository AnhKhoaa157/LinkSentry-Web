import * as z from 'zod/mini';

import type { RiskLevel } from '@/features/scanner/schemas/scanResponse';
import { apiClient } from '@/lib/api/client';
import { localeRequestConfig, type LocaleRequestOptions } from '@/lib/api/localeRequestConfig';

const chatResponseSchema = z.object({ data: z.object({ reply: z.string().check(z.minLength(1)) }) });

export interface ChatTurn {
  readonly role: 'USER' | 'ASSISTANT';
  readonly content: string;
}

/** The only parts of a scan result the assistant may see: no link, hostname or finding text. */
export interface ChatResult {
  readonly score: number;
  readonly riskLevel: RiskLevel;
  readonly ruleIds: readonly string[];
}

/** Sends recent turns and returns the assistant's plain-text reply. */
export async function postChat(
  messages: readonly ChatTurn[],
  result: ChatResult | null,
  options?: LocaleRequestOptions,
): Promise<string> {
  const response = await apiClient.post<unknown>(
    '/api/v1/chat',
    { messages, result },
    // Longer than the backend's own 20-second provider timeout.
    { ...localeRequestConfig(options), timeout: 30_000 },
  );
  return chatResponseSchema.parse(response.data).data.reply;
}
