import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { bootstrapDevice } from '@/features/license/api/device';
import { apiClient } from '@/lib/api/client';
import { LinkChecklist } from '@/features/scanner/components/LinkChecklist';
import { renderWithProviders } from '@/test/renderWithProviders';

function scanData(input: string) {
  return {
    scanId: null,
    input,
    normalized: {
      scheme: 'https',
      host: 'redacted.invalid',
      asciiHost: 'redacted.invalid',
      registrableDomain: 'redacted.invalid',
      port: null,
      path: '/',
      queryPresent: false,
      fragmentPresent: false,
    },
    score: 10,
    riskLevel: 'MODERATE',
    findings: [],
    analyzedAt: '2026-11-06T00:00:00Z',
  };
}

function batchResponse(results: unknown[]) {
  return { data: { results }, meta: { engineVersion: '0.1.0' } };
}

function completeItem(index: number, input: string) {
  return { index, status: 'COMPLETE', result: scanData(input) };
}

function axiosErrorWithResponse(status: number, data: unknown) {
  const headers = new AxiosHeaders();
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', { headers }, null, {
    status,
    statusText: 'Error',
    headers,
    config: { headers },
    data,
  });
}

const checkButton = () => screen.getByRole('button', { name: /^Check \d+ link/ });
const box = (link: string) => screen.getByRole('checkbox', { name: link });

const FIRST = 'https://private.invalid/first?token=raw-secret';
const SECOND = 'https://private.invalid/second';
const THIRD = 'https://private.invalid/third';
const FOURTH = 'https://private.invalid/fourth';

describe('LinkChecklist', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('submits one batch request and shows the redacted server values as inert text', async () => {
    let resolveBatch: ((value: { data: unknown }) => void) | undefined;
    const postSpy = vi.spyOn(apiClient, 'post').mockReturnValueOnce(
      new Promise<{ data: unknown }>((resolve) => {
        resolveBatch = resolve;
      }) as never,
    );
    const user = userEvent.setup();
    const { container } = renderWithProviders(<LinkChecklist links={[FIRST, SECOND]} />);

    await user.click(checkButton());

    await waitFor(() => expect(postSpy).toHaveBeenCalledOnce());
    expect(postSpy).toHaveBeenCalledWith('/api/v1/scans/batch', { urls: [FIRST, SECOND] }, expect.anything());
    expect(screen.getAllByText('Scanning')).toHaveLength(2);

    resolveBatch?.({
      data: batchResponse([
        // In another order than sent.
        completeItem(1, 'https://redacted.invalid/second'),
        completeItem(0, 'https://redacted.invalid/first?[redacted]'),
      ]),
    });

    expect(await screen.findByText('https://redacted.invalid/first?[redacted]')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      expect.stringContaining('/first?[redacted]'),
      expect.stringContaining('/second'),
    ]);
    expect(screen.getByText('Checked 2 of 2 links.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /download CSV/i })).toBeEnabled();
    expect(screen.queryByRole('button', { name: /^Check/ })).not.toBeInTheDocument();
    expect(container.querySelector('a[href*=".invalid"]')).toBeNull();
    expect(container).not.toHaveTextContent('raw-secret');
  });

  it('checks only the links that are ticked', async () => {
    const postSpy = vi
      .spyOn(apiClient, 'post')
      .mockResolvedValueOnce({ data: batchResponse([completeItem(0, 'https://redacted.invalid/second')]) });
    const user = userEvent.setup();

    renderWithProviders(<LinkChecklist links={[FIRST, SECOND]} />);
    await user.click(box(FIRST));
    await user.click(checkButton());

    expect(await screen.findByText('https://redacted.invalid/second')).toBeInTheDocument();
    expect(postSpy.mock.calls[0]?.[1]).toEqual({ urls: [SECOND] });
    // What is left is ready for another round.
    expect(box(FIRST)).toBeChecked();

    await user.click(box(FIRST));
    expect(checkButton()).toBeDisabled();
  });

  it('never sends a link that the server would refuse, and says why', async () => {
    const postSpy = vi
      .spyOn(apiClient, 'post')
      .mockResolvedValueOnce({ data: batchResponse([completeItem(0, 'https://redacted.invalid/first')]) });
    const user = userEvent.setup();

    renderWithProviders(<LinkChecklist links={['https://private.invalid/' + 'a'.repeat(2100), SECOND]} />);
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    expect(screen.getByText('Invalid')).toBeInTheDocument();
    await user.click(checkButton());

    expect(await screen.findByText('https://redacted.invalid/first')).toBeInTheDocument();
    expect(postSpy.mock.calls[0]?.[1]).toEqual({ urls: [SECOND] });
  });

  it('takes as many as the free limit, then ticks the rest', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: batchResponse([1, 2, 3].map((n) => completeItem(n - 1, 'https://redacted.invalid/' + n))),
    });
    const user = userEvent.setup();

    renderWithProviders(<LinkChecklist links={[FIRST, SECOND, THIRD, FOURTH]} />);
    expect(screen.getByText(/up to 3 links go in one check/i)).toBeInTheDocument();
    expect(box(FOURTH)).not.toBeChecked();
    expect(box(FOURTH)).toBeDisabled();

    await user.click(checkButton());

    expect(await screen.findByText('https://redacted.invalid/3')).toBeInTheDocument();
    expect(box(FOURTH)).toBeChecked();
    expect(checkButton()).toHaveTextContent('Check 1 link');
  });

  it('keeps completed results and marks quota-exhausted and remaining links', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: batchResponse([
        completeItem(0, 'https://redacted.invalid/first'),
        {
          index: 1,
          status: 'FAILED',
          error: {
            code: 'ANONYMOUS_TRIAL_EXHAUSTED',
            message: 'Request a license to continue scanning.',
            traceId: 'trace-trial',
          },
        },
        { index: 2, status: 'SKIPPED' },
      ]),
    });
    const user = userEvent.setup();

    renderWithProviders(<LinkChecklist links={[FIRST, SECOND, THIRD]} />);
    await user.click(checkButton());

    expect(await screen.findByText('https://redacted.invalid/first')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Batch processing stopped at a service limit or error. Completed results are still available.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Skipped')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /see the license types/i })).toHaveAttribute('href', '/license');
    expect(postSpy).toHaveBeenCalledOnce();
  });

  it('repeats a failed installation setup before it sends the links, then shows the results', async () => {
    vi.mocked(bootstrapDevice).mockRejectedValueOnce(new AxiosError('Network Error', AxiosError.ERR_NETWORK));
    const postSpy = vi
      .spyOn(apiClient, 'post')
      .mockResolvedValueOnce({ data: batchResponse([completeItem(0, 'https://redacted.invalid/first')]) });
    const user = userEvent.setup();

    renderWithProviders(<LinkChecklist links={[FIRST]} />);
    await waitFor(() => expect(bootstrapDevice).toHaveBeenCalledOnce());
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    await user.click(checkButton());

    expect(await screen.findByText('https://redacted.invalid/first')).toBeInTheDocument();
    expect(bootstrapDevice).toHaveBeenCalledTimes(2);
    expect(bootstrapDevice).toHaveBeenCalledBefore(postSpy);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });
  });

  it('marks every link failed when the request itself fails, and lets it be repeated', async () => {
    vi.spyOn(apiClient, 'post').mockRejectedValueOnce(
      axiosErrorWithResponse(503, {
        code: 'TRIAL_QUOTA_UNAVAILABLE',
        message: 'The trial scan quota is temporarily unavailable. Please try again shortly.',
        traceId: 'trace-quota',
      }),
    );
    const user = userEvent.setup();

    renderWithProviders(<LinkChecklist links={[FIRST, SECOND]} />);
    await user.click(checkButton());

    expect(
      await screen.findAllByText('The trial scan limit is temporarily unavailable. Please try again later.'),
    ).toHaveLength(2);
    expect(screen.getAllByText('Failed')).toHaveLength(2);
    expect(checkButton()).toBeEnabled();
    expect(box(FIRST)).toBeChecked();
  });
});
