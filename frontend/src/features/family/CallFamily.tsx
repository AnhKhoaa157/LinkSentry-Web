import { Link } from 'react-router';

import { useFamilyContact } from '@/features/family/familyContact';
import { useLocale } from '@/lib/i18n/useLocale';

interface Props {
  /** Offers to save somebody when nobody is, on a page with room for it. */
  readonly offersToSave?: boolean;
}

/** One tap to ask somebody trusted, at the moment a scammer says to tell nobody. */
export function CallFamily({ offersToSave = false }: Props) {
  const { t } = useLocale();
  const contact = useFamilyContact();

  if (contact === null) {
    return offersToSave ? (
      <p className="body-secondary text-base leading-7">
        <Link
          to="/prepare#family-contact"
          className="text-accent-strong font-bold underline underline-offset-4"
        >
          {t('family.offer')}
        </Link>
      </p>
    ) : null;
  }
  return (
    <div className="surface-inset flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
      <p className="text-content-primary min-w-0 flex-1 basis-56 text-sm leading-6">{t('family.ask')}</p>
      <a href={`tel:${contact.number}`} className="ui-button ui-button-primary min-h-12 wrap-anywhere">
        {t('family.call', { name: contact.name })}
      </a>
    </div>
  );
}
