import { useState } from 'react';

import { dialLink, HOTLINES } from '@/features/official/hotlines';
import { useLocale } from '@/lib/i18n/useLocale';

/** The first thing to do after a loss, without a search that could turn up a false hotline. */
export function BankHotline() {
  const { t } = useLocale();
  const [chosen, setChosen] = useState('');
  const hotline = HOTLINES.find(({ id }) => id === chosen);

  return (
    <section aria-labelledby="hotline-heading" className="surface-panel p-5 sm:p-6">
      <h2 id="hotline-heading" className="section-title text-content-primary">
        {t('hotline.title')}
      </h2>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <label htmlFor="hotline-bank" className="ui-label">
            {t('hotline.choose')}
          </label>
          <select
            id="hotline-bank"
            value={chosen}
            onChange={(event) => setChosen(event.target.value)}
            className="ui-input mt-2 min-h-12 px-4 text-base"
          >
            <option value="">{t('hotline.none')}</option>
            {HOTLINES.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div role="status" className="min-w-0">
          {hotline === undefined ? null : (
            <a href={dialLink(hotline)} className="ui-button ui-button-primary min-h-12">
              {t('hotline.call', { number: hotline.number })}
            </a>
          )}
        </div>
      </div>
      <p className="body-muted mt-4 text-sm leading-6">{t('hotline.note')}</p>
    </section>
  );
}
