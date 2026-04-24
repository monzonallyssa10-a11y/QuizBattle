export const BASE_POINTS = 100;
export const TIME_BONUS_MAX = 50;
export const STREAK_MULTIPLIERS = [1, 1, 1.2, 1.5, 2.0];

export function calculateScore(
  isCorrect: boolean,
  timeLeftSeconds: number,
  totalTimeSeconds: number,
  streak: number
): number {
  if (!isCorrect) return 0;

  const timeBonus = Math.round(
    TIME_BONUS_MAX * (timeLeftSeconds / totalTimeSeconds)
  );

  const multiplierIndex = Math.min(streak, STREAK_MULTIPLIERS.length - 1);
  const multiplier = STREAK_MULTIPLIERS[multiplierIndex];

  return Math.round((BASE_POINTS + timeBonus) * multiplier);
}

// Lifeline halves the points but removes 2 wrong answers
export function applyLifeline(
  score: number,
  lifelineUsed: boolean
): number {
  if (!lifelineUsed) return score;
  return Math.round(score * 0.5);
}
