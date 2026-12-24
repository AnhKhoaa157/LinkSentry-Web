import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ServerWakeNotice } from '@/components/layout/ServerWakeNotice';
import { markServerSilent, waitForServer } from '@/lib/api/serverWake';
import { renderWithProviders } from '@/test/renderWithProviders';
import { HttpError } from '@/lib/api/http';
import { probeClient } from '@/lib/api/serverWake';

describe('ServerWakeNotice', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.useFakeTimers();
    markServerSilent();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('explains the wait and how long it has lasted, then disappears once the server is up', async () => {
    const health = vi.spyOn(probeClient, 'get').mockRejectedValue(new HttpError());
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    renderWithProviders(<ServerWakeNotice />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    const wait = waitForServer();
    await act(() => vi.advanceTimersByTimeAsync(65_500));
    expect(screen.getByRole('status')).toHaveTextContent(/the server is starting again/i);
    expect(screen.getByText('Waited 1:05')).toBeInTheDocument();
    // Read out once, not every second.
    expect(screen.getByRole('status')).not.toHaveTextContent('1:05');

    online.mockReturnValue(false);
    await act(() => vi.advanceTimersByTimeAsync(1_000));
    expect(screen.getByRole('status')).toHaveTextContent(/you are offline/i);

    health.mockResolvedValue({ data: { status: 'UP' } });
    await act(() => vi.advanceTimersByTimeAsync(3_000));
    await wait;
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
