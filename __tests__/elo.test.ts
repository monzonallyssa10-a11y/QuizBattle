import { calculateExpectedScore, calculateNewRating, getRatingChange } from '../src/algorithms/elo';

describe('ELO Algorithm', () => {
  test('expected score is 0.5 when ratings are equal', () => {
    const result = calculateExpectedScore(1200, 1200);
    expect(result).toBeCloseTo(0.5);
  });

  test('expected score is higher when player has higher rating', () => {
    const result = calculateExpectedScore(1400, 1200);
    expect(result).toBeGreaterThan(0.5);
  });

  test('rating increases after a win', () => {
    const newRating = calculateNewRating(1200, 1200, true);
    expect(newRating).toBeGreaterThan(1200);
  });

  test('rating decreases after a loss', () => {
    const newRating = calculateNewRating(1200, 1200, false);
    expect(newRating).toBeLessThan(1200);
  });

  test('rating change is larger when upset (lower beats higher)', () => {
    const upsetChange = getRatingChange(1000, 1400, true);
    const normalChange = getRatingChange(1400, 1000, true);
    expect(upsetChange).toBeGreaterThan(normalChange);
  });
});
