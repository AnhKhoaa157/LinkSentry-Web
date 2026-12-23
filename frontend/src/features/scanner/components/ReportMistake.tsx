import type { ScanData } from '@/features/scanner/schemas/scanResponse';
import { useLocale } from '@/lib/i18n/useLocale';

const FORM = 'https://github.com/AnhKhoaa157/LinkSentry-Web/issues/new?template=wrong-result.yml';

/**
 * Opens a public form about a wrong score. It is filled in with the score and the names of the
 * rules only: the link and its domain are left for the visitor to decide.
 */
export function ReportMistake({ data }: { readonly data: ScanData }) {
  const { t } = useLocale();
  const rules = data.findings.map(({ ruleId }) => ruleId).join(', ');
  const result = `${data.score}/100${rules === '' ? '' : `: ${rules}`}`;

  return (
    <p className="body-muted text-xs leading-5">
      <a
        href={`${FORM}&result=${encodeURIComponent(result)}`}
        target="_blank"
        rel="noreferrer"
        className="text-accent-strong font-bold underline underline-offset-4"
      >
        {t('scanner.mistake.link')}
      </a>{' '}
      {t('scanner.mistake.note')}
    </p>
  );
}
