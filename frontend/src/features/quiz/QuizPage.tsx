import { Link, useLocation } from 'react-router';

import { LinkText } from '@/components/ui/LinkText';
import { MESSAGE_QUESTIONS, type MessageQuestion } from '@/features/quiz/messageQuestions';
import { QuizGame } from '@/features/quiz/QuizGame';
import { drawFrom, drawGame, type QuizQuestion } from '@/features/quiz/questions';
import { SCAM_TYPES } from '@/features/scams/scamTypes';
import { useLocale } from '@/lib/i18n/useLocale';

const MESSAGES_HASH = '#messages';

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

/** Links to tell apart, each explained by the domain that is really registered. */
function LinkGame() {
  const { t } = useLocale();
  return (
    <QuizGame<QuizQuestion>
      draw={drawGame}
      isReal={(question) => question.isReal}
      heading={(question) => t('quiz.question', { name: question.claim })}
      subject={(question, isAnswered) => <QuizLink link={question.link} isMarked={isAnswered} />}
      verdict={(question) => t(question.isReal ? 'quiz.isReal' : 'quiz.isFake', { name: question.claim })}
      explanation={(question) => (
        <>
          <p className="text-content-primary text-sm leading-6">
            {t('quiz.registered')}{' '}
            <strong className="font-mono wrap-anywhere">
              <LinkText>{question.link[1]}</LinkText>
            </strong>
          </p>
          <p className="body-secondary text-sm leading-6">{t(`quiz.why.${question.id}`)}</p>
        </>
      )}
      reason={(question) => t(`quiz.why.${question.id}`)}
      realLabel={t('quiz.real')}
      fakeLabel={t('quiz.fake')}
      lookAgain={t('quiz.lookAgain')}
      path="/quiz"
      title={t('quiz.title')}
    />
  );
}

const isEveryday = (question: MessageQuestion) => question.scam === undefined;

/** Messages to stop at or not, each explained by what it asks for. */
function MessageGame() {
  const { locale, t } = useLocale();
  return (
    <QuizGame<MessageQuestion>
      draw={(lastGame) => drawFrom(MESSAGE_QUESTIONS, isEveryday, lastGame)}
      isReal={isEveryday}
      heading={() => t('quiz.messages.question')}
      subject={(question) => (
        <blockquote className="surface-inset text-content-primary p-4 text-base leading-7 wrap-anywhere">
          {question.copy[locale].text}
        </blockquote>
      )}
      verdict={(question) => t(isEveryday(question) ? 'quiz.messages.isEveryday' : 'quiz.messages.isScam')}
      explanation={(question) => {
        const scam = SCAM_TYPES.find((type) => type.id === question.scam);
        return (
          <>
            <p className="body-secondary text-sm leading-6">{question.copy[locale].why}</p>
            {scam ? (
              <p className="text-sm leading-6">
                <Link
                  to={`/scams#${scam.id}`}
                  className="text-accent-strong font-bold underline underline-offset-4"
                >
                  {t('quiz.messages.story', { title: scam.copy[locale].title })}
                </Link>
              </p>
            ) : null}
          </>
        );
      }}
      reason={(question) => question.copy[locale].why}
      realLabel={t('quiz.messages.everyday')}
      fakeLabel={t('quiz.messages.stop')}
      lookAgain={t('quiz.messages.lookAgain')}
      path={`/quiz${MESSAGES_HASH}`}
      title={t('quiz.messages.title')}
    />
  );
}

/** Two short games: which link is genuine, and at which message to stop. */
export function QuizPage() {
  const { t } = useLocale();
  const isAboutMessages = useLocation().hash === MESSAGES_HASH;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      <header className="page-intro space-y-4">
        <p className="eyebrow">{t('quiz.eyebrow')}</p>
        <h1 className="display-title text-content-primary text-4xl sm:text-5xl">
          {t(isAboutMessages ? 'quiz.messages.title' : 'quiz.title')}
        </h1>
        <p className="body-secondary text-base leading-7">
          {t(isAboutMessages ? 'quiz.messages.intro' : 'quiz.intro')}
        </p>
        <nav aria-label={t('quiz.choose')} className="flex flex-wrap gap-3">
          {[false, true].map((messages) => (
            <Link
              key={String(messages)}
              to={messages ? `/quiz${MESSAGES_HASH}` : '/quiz'}
              aria-current={messages === isAboutMessages ? 'page' : undefined}
              className={`ui-button ${messages === isAboutMessages ? 'ui-button-primary' : 'ui-button-secondary'}`}
            >
              {t(messages ? 'quiz.chooseMessages' : 'quiz.chooseLinks')}
            </Link>
          ))}
        </nav>
      </header>

      {isAboutMessages ? <MessageGame /> : <LinkGame />}

      <p className="body-muted text-xs leading-5">
        {t(isAboutMessages ? 'quiz.messages.note' : 'quiz.note')}
      </p>
    </div>
  );
}
