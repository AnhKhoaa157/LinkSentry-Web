import { LinkText } from '@/components/ui/LinkText';
import { readableHost } from '@/features/scanner/readableHost';
import type { NormalizedUrlResponse } from '@/features/scanner/schemas/scanResponse';
import { useLocale } from '@/lib/i18n/useLocale';

/** Splits a host so that every second part holds letters outside a-z. */
const UNUSUAL_LETTERS = /([^\p{ASCII}]+)/u;

function splitHost(
  host: string,
  registrableDomain: string | null,
): { readonly prefix: string | null; readonly registrable: string | null } {
  if (!registrableDomain || (host !== registrableDomain && !host.endsWith('.' + registrableDomain))) {
    return { prefix: null, registrable: null };
  }
  const prefixEnd = host.length - registrableDomain.length;
  const prefix = host.slice(0, prefixEnd).replace(/\.$/, '');
  return { prefix: prefix.length > 0 ? prefix : null, registrable: registrableDomain };
}

/** Whose link it is: the host as text, with the registered domain in bold. */
export function LinkOwner({ normalized }: { readonly normalized: NormalizedUrlResponse }) {
  const { t } = useLocale();
  // The registered domain comes in ASCII, so it only lines up with the ASCII host.
  const { prefix, registrable } = splitHost(normalized.asciiHost, normalized.registrableDomain);
  const readable = readableHost(normalized.asciiHost);

  return (
    <div>
      <p className="font-mono text-base leading-6 wrap-anywhere sm:text-lg">
        {registrable ? (
          <>
            {prefix ? (
              <>
                <span className="text-content-muted">
                  <LinkText>{prefix}</LinkText>.
                </span>
                <wbr />
              </>
            ) : null}
            <span className="text-content-primary font-bold">
              <LinkText>{registrable}</LinkText>
            </span>
          </>
        ) : (
          <span className="text-content-primary font-bold">
            <LinkText>{normalized.asciiHost}</LinkText>
          </span>
        )}
        {normalized.port !== null ? <span className="text-content-secondary">:{normalized.port}</span> : null}
      </p>

      {readable !== normalized.asciiHost ? (
        <div className="mt-3 text-sm leading-6">
          <p className="body-secondary">{t('domain.readable')}</p>
          <p className="text-content-primary font-mono break-all">
            {readable.split(UNUSUAL_LETTERS).map((part, index) =>
              index % 2 === 1 ? (
                <mark key={index} className="bg-accent-soft text-accent-strong rounded font-bold">
                  {part}
                </mark>
              ) : (
                part
              ),
            )}
          </p>
          <p className="body-muted mt-1 text-xs leading-5">{t('domain.readable.note')}</p>
        </div>
      ) : null}

      <p className="body-secondary mt-2 text-sm leading-6">
        {t(registrable ? 'domain.owner' : 'domain.unknown')}
      </p>
    </div>
  );
}
