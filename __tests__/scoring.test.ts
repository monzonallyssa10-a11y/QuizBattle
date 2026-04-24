import { calculateScore, applyLifeline, BASE_POINTS, TIME_BONUS_MAX } from '../src/algorithms/scoring';

describe('Scoring Algorithm', () => {
  test('returns 0 for incorrect answer', () => {
    expect(calculateScore(false, 10, 15, 0)).toBe(0);
  });

  test('correct answer with full time gives max base + time bonus', () => {
    const score = calculateScore(true, 15, 15, 0);
    expect(score).toBe(BASE_POINTS + TIME_BONUS_MAX);
  });

  test('correct answer with no time left gives only base points', () => {
    const score = calculateScore(true, 0, 15, 0);
    expect(score).toBe(BASE_POINTS);
  });

  test('streak of 2 applies 1.2x multiplier', () => {
    const noStreak = calculateScore(true, 15, 15, 0);
    const withStreak = calculateScore(true, 15, 15, 2);
    expect(withStreak).toBeGreaterThan(noStreak);
    expect(withStreak).toBe(Math.round((BASE_POINTS + TIME_BONUS_MAX) * 1.2));
  });

  test('applyLifeline halves the score when used', () => {
    expect(applyLifeline(200, true)).toBe(100);
  });

  test('applyLifeline does not change score when not used', () => {
    expect(applyLifeline(200, false)).toBe(200);
  });
});
