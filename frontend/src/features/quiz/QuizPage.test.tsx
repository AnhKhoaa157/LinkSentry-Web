import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { drawGame, GAME_LENGTH, QUESTIONS, shuffled } from '@/features/quiz/questions';
import { QuizPage } from '@/features/quiz/QuizPage';
import { findLinks } from '@/features/scanner/findLinks';
import { withoutNameBeforeHost } from '@/features/scanner/nameBeforeHost';
import { apiClient } from '@/lib/api/client';
import { renderWithProviders } from '@/test/renderWithProviders';

type Question = (typeof QUESTIONS)[number];

/** The question on the page; two of them name the same sender, so the link decides. */
function shownQuestion(): Question {
  const page = document.body.textContent ?? '';
  const question = QUESTIONS.find((item) => page.includes(item.link.join('')));
  if (question === undefined) {
    throw new Error('No question is shown.');
  }
  return question;
}

const button = (name: string) => screen.getByRole('button', { name });

describe('quiz questions', () => {
  it('mixes real and fake links, each a link the scanner would read whole', () => {
    expect(QUESTIONS).toHaveLength(30);
    expect(new Set(QUESTIONS.map((question) => question.id)).size).toBe(30);
    for (const question of QUESTIONS) {
      const link = question.link.join('');
      expect(findLinks(link)).toEqual([withoutNameBeforeHost(link)]);
      // The browser agrees on where the host ends, also in the "@" question.
      expect(('.' + new URL(link).hostname).endsWith('.' + question.link[1])).toBe(true);
    }
  });

  it('keeps every question when it shuffles', () => {
    expect(shuffled([1, 2, 3, 4], () => 0)).toEqual([2, 3, 4, 1]);
    expect(new Set(shuffled(QUESTIONS))).toEqual(new Set(QUESTIONS));
  });

  it('draws ten different questions, four to six of them real, and other ones next time', () => {
    for (const random of [() => 0, () => 0.5, () => 0.999]) {
      const game = drawGame([], random);
      expect(new Set(game).size).toBe(GAME_LENGTH);
      const realCount = game.filter((question) => question.isReal).length;
      expect(realCount).toBeGreaterThanOrEqual(4);
      expect(realCount).toBeLessThanOrEqual(6);

      const nextGame = drawGame(game, random);
      expect(nextGame.filter((question) => game.includes(question))).toEqual([]);
    }
  });
});

describe('QuizPage', () => {
  it('explains each answer by the registered domain, counts the score and lists what was missed', async () => {
    const getSpy = vi.spyOn(apiClient, 'get');
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();
    renderWithProviders(<QuizPage />);

    // Answers everything with "Fake": right for the fake links only.
    let realCount = 0;
    for (let number = 1; number <= GAME_LENGTH; number++) {
      expect(screen.getByText(new RegExp(`^Question ${number} of 10`))).toBeInTheDocument();
      const question = shownQuestion();
      realCount += question.isReal ? 1 : 0;
      expect(document.querySelector('mark')).toBeNull();

      await user.click(button('Fake'));

      expect(document.querySelector('mark')).toHaveTextContent(question.link[1]);
      expect(screen.getByRole('status')).toHaveTextContent(question.isReal ? 'Not quite.' : 'Right.');
      expect(screen.getByRole('status')).toHaveTextContent('Registered domain: ' + question.link[1]);
      expect(screen.queryByRole('button', { name: 'Real' })).not.toBeInTheDocument();
      const next = button(number < 10 ? 'Next question' : 'See my score');
      expect(next).toHaveFocus();
      await user.click(next);
      expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
    }

    expect(
      screen.getByRole('heading', { name: `You got ${10 - realCount} of 10 right` }),
    ).toBeInTheDocument();
    const missed = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(missed).toHaveLength(realCount);
    expect(document.querySelectorAll('a[href^="http"]')).toHaveLength(0);
    expect(getSpy).not.toHaveBeenCalled();
    expect(postSpy).not.toHaveBeenCalled();

    await user.click(button('Play again'));
    expect(screen.getByText('Question 1 of 10 · 0 right')).toBeInTheDocument();
  });
});
