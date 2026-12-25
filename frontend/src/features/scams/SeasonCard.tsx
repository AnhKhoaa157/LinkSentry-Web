import { Link } from 'react-router';

import { seasonOf } from '@/features/scams/season';
import { useLocale } from '@/lib/i18n/useLocale';

const HEADING_ID = 'season-heading';

/** The scams that go with this part of the year, one tap from the story of each. */
export function SeasonCard() {
  const { locale } = useLocale();
  const season = seasonOf(new Date());

  return (
    <section aria-labelledby={HEADING_ID} className="surface-panel p-4 sm:p-6 md:col-span-2">
      <h2 id={HEADING_ID} className="text-content-primary text-base font-bold tracking-tight">
        {season.title[locale]}
      </h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {season.stories.map(([id, label]) => (
          <li key={id}>
            <Link to={{ pathname: '/scams', hash: id }} className="ui-button ui-button-secondary">
              {label[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
