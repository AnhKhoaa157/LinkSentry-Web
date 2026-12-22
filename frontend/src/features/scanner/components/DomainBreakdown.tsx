import { LinkText } from '@/components/ui/LinkText';
import { readableHost } from '@/features/scanner/readableHost';
import type { NormalizedUrlResponse } from '@/features/scanner/schemas/scanResponse';
import { useLocale } from '@/lib/i18n/useLocale';

interface Props {
  readonly normalized: NormalizedUrlResponse;
  /** The checked link as the server hands it back, without its private parts. */
  readonly submitted: string;
}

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

/** Presents normalized server fields as text, with the registered boundary visually separated. */
export function DomainBreakdown({ normalized, submitted }: Props) {
  const { t } = useLocale();
  // The registered domain comes in ASCII, so it only lines up with the ASCII host.
  const { prefix, registrable } = splitHost(normalized.asciiHost, normalized.registrableDomain);
  const readable = readableHost(normalized.asciiHost);

  return (
    <section className="surface-panel p-5" aria-labelledby="domain-breakdown-heading">
      <h3 id="domain-breakdown-heading" className="text-content-primary text-lg font-bold">
        {t('domain.host')}
      </h3>

      <p className="border-border-default bg-surface-inset mt-4 rounded-lg border px-3 py-3 font-mono text-sm wrap-anywhere">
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

      <p className="body-secondary mt-3 text-sm leading-6">
        {t(registrable ? 'domain.owner' : 'domain.unknown')}
      </p>

      <details className="border-border-default mt-4 border-t pt-1">
        <summary className="text-content-primary cursor-pointer py-3 text-sm font-bold">
          {t('scanner.details')}
        </summary>
        <p className="body-muted mt-1 text-xs font-bold">{t('scanner.analyzedLink')}</p>
        <p className="text-content-primary mt-1 font-mono text-sm leading-6 wrap-anywhere">
          <LinkText>{submitted}</LinkText>
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
          <DataPoint
            label={t('domain.registered')}
            value={registrable ?? t('domain.unknown')}
            wide={!registrable}
          />
          <DataPoint label={t('domain.scheme')} value={normalized.scheme.toUpperCase()} />
          {normalized.port !== null ? (
            <DataPoint label={t('domain.port')} value={String(normalized.port)} />
          ) : null}
          <DataPoint label={t('domain.path')} value={normalized.path || '/'} wide />
          <DataPoint
            label={t('domain.query')}
            value={normalized.queryPresent ? t('domain.yes') : t('domain.no')}
          />
          <DataPoint
            label={t('domain.fragment')}
            value={normalized.fragmentPresent ? t('domain.yes') : t('domain.no')}
          />
        </dl>
      </details>
    </section>
  );
}

function DataPoint({
  label,
  value,
  wide = false,
}: {
  readonly label: string;
  readonly value: string;
  readonly wide?: boolean;
}) {
  return (
    <div className={wide ? 'col-span-2 min-w-0' : 'min-w-0'}>
      <dt className="body-muted text-xs font-bold">{label}</dt>
      <dd className="text-content-primary mt-1 font-mono text-xs break-words">{value}</dd>
    </div>
  );
}
