import { describe, expect, it } from 'vitest';

import { RELATED_SCAM } from '@/features/scams/relatedScam';
import { SCAM_TYPES } from '@/features/scams/scamTypes';

describe('RELATED_SCAM', () => {
  it('only names stories that the scams page has', () => {
    const ids = SCAM_TYPES.map((scam) => scam.id);
    for (const id of Object.values(RELATED_SCAM)) {
      expect(ids).toContain(id);
    }
  });
});
