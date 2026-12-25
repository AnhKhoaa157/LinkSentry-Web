import { useId, useState, type FormEvent } from 'react';

import {
  dialledNumber,
  forgetFamilyContact,
  LONGEST_NAME,
  saveFamilyContact,
  useFamilyContact,
} from '@/features/family/familyContact';
import { useLocale } from '@/lib/i18n/useLocale';

/** Saves one person to call before trusting a stranger, on this device only. */
export function FamilyForm() {
  const { t } = useLocale();
  const contact = useFamilyContact();
  const id = useId();
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [problem, setProblem] = useState<'name' | 'number' | null>(null);
  const [status, setStatus] = useState<'saved' | 'removed' | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    const dialled = dialledNumber(number);
    const wrong = trimmed === '' ? 'name' : dialled === null ? 'number' : null;
    setProblem(wrong);
    if (wrong !== null || dialled === null) {
      setStatus(null);
      document.getElementById(`${id}-${wrong ?? 'number'}`)?.focus();
      return;
    }
    saveFamilyContact({ name: trimmed, number: dialled });
    setName('');
    setNumber('');
    setStatus('saved');
  }

  function handleRemove() {
    forgetFamilyContact();
    setStatus('removed');
  }

  return (
    <div id="family-contact" className="surface-panel scroll-mt-24 p-4 sm:p-5">
      <h2 className="text-content-primary text-base font-bold">{t('family.title')}</h2>
      <p className="body-secondary mt-1 text-base leading-7">{t('family.intro')}</p>
      {contact === null ? (
        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-name`} className="ui-label">
                {t('family.name')}
              </label>
              <input
                id={`${id}-name`}
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={LONGEST_NAME}
                autoComplete="off"
                aria-invalid={problem === 'name'}
                aria-describedby={problem === 'name' ? `${id}-problem` : undefined}
                className="ui-input mt-2 min-h-12 px-4 text-base"
              />
            </div>
            <div>
              <label htmlFor={`${id}-number`} className="ui-label">
                {t('family.number')}
              </label>
              <input
                id={`${id}-number`}
                type="tel"
                value={number}
                onChange={(event) => setNumber(event.target.value)}
                maxLength={24}
                autoComplete="off"
                aria-invalid={problem === 'number'}
                aria-describedby={problem === 'number' ? `${id}-problem` : undefined}
                className="ui-input mt-2 min-h-12 px-4 text-base"
              />
            </div>
          </div>
          {problem === null ? null : (
            <p id={`${id}-problem`} role="alert" className="text-danger text-sm">
              {t(`family.problem.${problem}`)}
            </p>
          )}
          <button type="submit" className="ui-button ui-button-primary min-h-12">
            {t('family.save')}
          </button>
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <p className="text-content-primary min-w-0 text-base font-bold wrap-anywhere">
            {contact.name}: {contact.number}
          </p>
          <button type="button" onClick={handleRemove} className="ui-button ui-button-secondary">
            {t('family.remove')}
          </button>
        </div>
      )}
      <p role="status" className="body-secondary mt-3 text-sm leading-6">
        {status === null ? '' : t(`family.${status}`)}
      </p>
    </div>
  );
}
