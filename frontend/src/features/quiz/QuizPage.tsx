import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';

import { LinkText } from '@/components/ui/LinkText';
import { drawGame, type QuizQuestion } from '@/features/quiz/questions';
import { useLocale } from '@/lib/i18n/useLocale';

/** A link as plain text. Once `isMarked`, the registered domain stands out. */
function QuizLink({ link, isMarked }: { readonly link: QuizQuestion['link']; readonly isMarked: boolean }) {
  const [before, registeredDomain, after] = link;
  return (
    <p className="surface-inset text-content-primary p-4 font-mono text-base leading-8 wrap-anywhere sm:text-lg">
      <LinkText>{before}</LinkText>
      {isMarked ? (
        <mark className="bg-accent-soft text-content-primary border-accent border-b-2 font-bold">
          <LinkText>{registeredDomain}</LinkText>
        </mark>
      ) : (
        <LinkText>{registeredDomain}</LinkText>
      )}
      <LinkText>{after}</LinkText>
    </p>
  );
}

/** Ten links to tell apart, each explained by the domain that is really registered. */
export function QuizPage() {
  const { t } = useLocale();
  const [questions, setQuestions] = useState(() => drawGame());
  /** One entry for each answered question: what the visitor chose. */
  const [answers, setAnswers] = useState<readonly boolean[]>([]);
  const [index, setIndex] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const hasMoved = useRef(false);

  const question = questions[index];
  const answer = answers[index];
  const missed = questions.filter((item, at) => answers[at] !== undefined && answers[at] !== item.isReal);
  const score = answers.length - missed.length;

  // The button that was pressed is gone, so the focus goes to what replaced it.
  useEffect(() => {
    if (answer !== undefined) {
      nextRef.current?.focus();
    }
  }, [answer]);
  useEffect(() => {
    if (hasMoved.current) {
      headingRef.current?.focus();
    }
  }, [index]);

  function moveTo(next: number) {
    hasMoved.current = true;
    setIndex(next);
  }

  function restart() {
    setQuestions((lastGame) => drawGame(lastGame));
    setAnswers([]);
    moveTo(0);
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      <header className="page-intro space-y-4">
        <p className="eyebrow">{t('quiz.eyebrow')}</p>
        <h1 className="display-title text-content-primary text-4xl sm:text-5xl">{t('quiz.title')}</h1>
        <p className="body-secondary text-base leading-7">{t('quiz.intro')}</p>
      </header>

      <section aria-labelledby="quiz-heading" className="surface-panel space-y-5 p-5 sm:p-7">
        {question !== undefined ? (
          <>
            <p className="eyebrow">
              {t('quiz.progress', { number: index + 1, total: questions.length, score })}
            </p>
            <h2
              id="quiz-heading"
              ref={headingRef}
              tabIndex={-1}
              className="text-content-primary text-lg leading-7 font-bold outline-none"
            >
              {t('quiz.question', { name: question.claim })}
            </h2>
            <QuizLink link={question.link} isMarked={answer !== undefined} />

            {answer === undefined ? (
              <div className="flex flex-wrap gap-3">
                {[true, false].map((choice) => (
                  <button
                    key={String(choice)}
                    type="button"
                    onClick={() => setAnswers([...answers, choice])}
                    className="ui-button ui-button-secondary min-w-32 flex-1 sm:flex-none"
                  >
                    {t(choice ? 'quiz.real' : 'quiz.fake')}
                  </button>
                ))}
              </div>
            ) : null}

            <div role="status" className="space-y-2">
              {answer !== undefined ? (
                <>
                  <p
                    className={
                      answer === question.isReal ? 'text-success font-bold' : 'text-danger font-bold'
                    }
                  >
                    {t(answer === question.isReal ? 'quiz.right' : 'quiz.wrong')}{' '}
                    {t(question.isReal ? 'quiz.isReal' : 'quiz.isFake', { name: question.claim })}
                  </p>
                  <p className="text-content-primary text-sm leading-6">
                    {t('quiz.registered')}{' '}
                    <strong className="font-mono wrap-anywhere">
                      <LinkText>{question.link[1]}</LinkText>
                    </strong>
                  </p>
                  <p className="body-secondary text-sm leading-6">{t(`quiz.why.${question.id}`)}</p>
                </>
              ) : null}
            </div>

            {answer !== undefined ? (
              <button
                ref={nextRef}
                type="button"
                onClick={() => moveTo(index + 1)}
                className="ui-button ui-button-primary"
              >
                {t(index + 1 < questions.length ? 'quiz.next' : 'quiz.finish')}
              </button>
            ) : null}
          </>
        ) : (
          <>
            <h2
              id="quiz-heading"
              ref={headingRef}
              tabIndex={-1}
              className="section-title text-content-primary outline-none"
            >
              {t('quiz.score', { score, total: questions.length })}
            </h2>
            <p className="body-secondary text-sm leading-6">
              {t(missed.length === 0 ? 'quiz.allRight' : 'quiz.lookAgain')}
            </p>
            {missed.length > 0 ? (
              <ul className="space-y-4">
                {missed.map((item) => (
                  <li key={item.id} className="space-y-2">
                    <QuizLink link={item.link} isMarked />
                    <p className="body-secondary text-sm leading-6">{t(`quiz.why.${item.id}`)}</p>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={restart} className="ui-button ui-button-primary">
                {t('quiz.again')}
              </button>
              <Link to="/" className="ui-button ui-button-secondary">
                {t('quiz.toScanner')}
              </Link>
            </div>
          </>
        )}
      </section>

      <p className="body-muted text-xs leading-5">{t('quiz.note')}</p>
    </div>
  );
}
