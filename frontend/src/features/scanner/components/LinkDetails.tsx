import { LinkText } from '@/components/ui/LinkText';
import type { NormalizedUrlResponse } from '@/features/scanner/schemas/scanResponse';
import { useLocale } from '@/lib/i18n/useLocale';

interface Props {
  readonly normalized: NormalizedUrlResponse;
  /** The checked link as the server hands it back, without its private parts. */
  readonly submitted: string;
}

/** The parts of the checked link as text, folded away because few people need them. */
export function LinkDetails({ normalized, submitted }: Props) {
  const { t } = useLocale();

  return (
    <details className="surface-inset px-4">
      <summary className="chevron text-content-primary cursor-pointer py-3.5 text-sm font-bold">
        {t('scanner.details')}
      </summary>
      <p className="body-muted mt-1 text-xs font-bold">{t('scanner.analyzedLink')}</p>
      <p className="text-content-primary mt-1 font-mono text-sm leading-6 wrap-anywhere">
        <LinkText>{submitted}</LinkText>
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 pb-4">
        <DataPoint
          label={t('domain.registered')}
          value={normalized.registrableDomain ?? t('domain.unknown')}
          wide={normalized.registrableDomain === null}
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
