import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import { ShareLink } from '@/components/ui/ShareLink';
import { useLocale } from '@/lib/i18n/useLocale';

interface Props<T> {
  readonly draw: (lastGame?: readonly T[]) => readonly T[];
  readonly isReal: (question: T) => boolean;
  readonly heading: (question: T) => string;
  /** What to judge. Once it is answered, it may show what gives it away. */
  readonly subject: (question: T, isAnswered: boolean) => ReactNode;
  readonly verdict: (question: T) => string;
  readonly explanation: (question: T) => ReactNode;
  /** Shown again in the list of missed questions. */
  readonly reason: (question: T) => string;
  readonly realLabel: string;
  readonly fakeLabel: string;
  readonly lookAgain: string;
  /** Where this quiz can be opened, and what to call it when it is passed on. */
  readonly path: string;
  readonly title: string;
}

/** Ten questions with two answers each, explained one by one, then the score and what was missed. */
export function QuizGame<T extends { readonly id: string }>(props: Props<T>) {
  const { draw, isReal, subject, reason } = props;
  const { t } = useLocale();
  const [questions, setQuestions] = useState(() => draw());
  /** One entry for each answered question: whether the visitor took it for a genuine one. */
  const [answers, setAnswers] = useState<readonly boolean[]>([]);
  const [index, setIndex] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const hasMoved = useRef(false);

  const question = questions[index];
  const answer = answers[index];
  const missed = questions.filter((item, at) => answers[at] !== undefined && answers[at] !== isReal(item));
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
    setQuestions((lastGame) => draw(lastGame));
    setAnswers([]);
    moveTo(0);
  }

  return (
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
            {props.heading(question)}
          </h2>
          {subject(question, answer !== undefined)}

          {answer === undefined ? (
            <div className="flex flex-wrap gap-3">
              {[true, false].map((choice) => (
                <button
                  key={String(choice)}
                  type="button"
                  onClick={() => setAnswers([...answers, choice])}
                  className="ui-button ui-button-secondary min-w-32 flex-1 sm:flex-none"
                >
                  {choice ? props.realLabel : props.fakeLabel}
                </button>
              ))}
            </div>
          ) : null}

          <div role="status" className="space-y-2">
            {answer !== undefined ? (
              <>
                <p
                  className={answer === isReal(question) ? 'text-success font-bold' : 'text-danger font-bold'}
                >
                  {t(answer === isReal(question) ? 'quiz.right' : 'quiz.wrong')} {props.verdict(question)}
                </p>
                {props.explanation(question)}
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
            {missed.length === 0 ? t('quiz.allRight') : props.lookAgain}
          </p>
          {missed.length > 0 ? (
            <ul className="space-y-4">
              {missed.map((item) => (
                <li key={item.id} className="space-y-2">
                  {subject(item, true)}
                  <p className="body-secondary text-sm leading-6">{reason(item)}</p>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={restart} className="ui-button ui-button-primary">
              {t('quiz.again')}
            </button>
            <ShareLink
              path={props.path}
              title={props.title}
              text={t('quiz.challenge', { score, total: questions.length })}
              label={t('quiz.challengeButton')}
            />
            <Link to="/" className="ui-button ui-button-secondary">
              {t('quiz.toScanner')}
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
