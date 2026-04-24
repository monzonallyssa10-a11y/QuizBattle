import { transition, gameFSM } from '../src/algorithms/fsm';

describe('Game FSM', () => {
  test('transitions from idle to lobby on FIND_MATCH', () => {
    expect(transition('idle', 'FIND_MATCH')).toBe('lobby');
  });

  test('transitions from lobby to round on MATCH_FOUND', () => {
    expect(transition('lobby', 'MATCH_FOUND')).toBe('round');
  });

  test('transitions from round to between_rounds on ANSWER', () => {
    expect(transition('round', 'ANSWER')).toBe('between_rounds');
  });

  test('transitions from round to between_rounds on TIMER_END', () => {
    expect(transition('round', 'TIMER_END')).toBe('between_rounds');
  });

  test('transitions from between_rounds to round on NEXT_ROUND', () => {
    expect(transition('between_rounds', 'NEXT_ROUND')).toBe('round');
  });

  test('transitions from between_rounds to result on FINISH_GAME', () => {
    expect(transition('between_rounds', 'FINISH_GAME')).toBe('result');
  });

  test('invalid transition returns current state', () => {
    expect(transition('idle', 'ANSWER')).toBe('idle');
  });

  test('result can go back to lobby on PLAY_AGAIN', () => {
    expect(transition('result', 'PLAY_AGAIN')).toBe('lobby');
  });
});
