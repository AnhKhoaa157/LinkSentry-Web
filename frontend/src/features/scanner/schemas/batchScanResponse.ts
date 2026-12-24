import * as z from 'zod/mini';

import { apiErrorSchema } from '@/lib/api/errors';
import { scanDataSchema } from '@/features/scanner/schemas/scanResponse';

const indexedItem = z.object({ index: z.int().check(z.nonnegative()) });

const batchScanItemSchema = z.discriminatedUnion('status', [
  z.extend(indexedItem, { status: z.literal('COMPLETE'), result: scanDataSchema }),
  z.extend(indexedItem, { status: z.literal('FAILED'), error: apiErrorSchema }),
  z.extend(indexedItem, { status: z.literal('SKIPPED') }),
]);

export const batchScanResponseSchema = z.object({
  data: z.object({ results: z.array(batchScanItemSchema) }),
  meta: z.object({ engineVersion: z.string() }),
});

export type BatchScanResponse = z.infer<typeof batchScanResponseSchema>;
