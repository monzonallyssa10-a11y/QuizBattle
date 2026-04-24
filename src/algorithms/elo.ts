// src/algorithms/elo.ts

const K_FACTOR = 32; // how much ELO changes per game

export function calculateExpectedScore(playerRating: number, opponentRating: number): number {
  return 1 / (1 + Math.pow(10, (opponentRating - playerRating) / 400));
}

export function calculateNewRating(
  currentRating: number,
  opponentRating: number,
  didWin: boolean
): number {
  const expected = calculateExpectedScore(currentRating, opponentRating);
  const actual = didWin ? 1 : 0;
  const change = Math.round(K_FACTOR * (actual - expected));
  return currentRating + change;
}

export function getRatingChange(
  currentRating: number,
  opponentRating: number,
  didWin: boolean
): number {
  const expected = calculateExpectedScore(currentRating, opponentRating);
  const actual = didWin ? 1 : 0;
  return Math.round(K_FACTOR * (actual - expected));
}