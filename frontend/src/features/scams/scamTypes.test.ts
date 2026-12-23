import { describe, expect, it } from 'vitest';

import { SCAM_TYPES } from '@/features/scams/scamTypes';
import { messageSigns } from '@/features/scanner/messageSigns';

describe('SCAM_TYPES', () => {
  it.each(SCAM_TYPES.map(({ id, sample }) => [id, sample] as const))(
    'has a sample of %s in which the scanner points something out',
    (_id, sample) => {
      expect(messageSigns(sample)).not.toEqual([]);
    },
  );
});
