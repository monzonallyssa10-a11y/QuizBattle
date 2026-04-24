export type GameState =
  | 'idle'
  | 'lobby'
  | 'round'
  | 'between_rounds'
  | 'result'
  | 'game_over';

export type GameEvent =
  | 'FIND_MATCH'
  | 'MATCH_FOUND'
  | 'START_ROUND'
  | 'ANSWER'
  | 'TIMER_END'
  | 'NEXT_ROUND'
  | 'FINISH_GAME'
  | 'PLAY_AGAIN'
  | 'GO_HOME';

type Transition = {
  [key in GameEvent]?: GameState;
};

type FSM = {
  [key in GameState]: Transition;
};

export const gameFSM: FSM = {
  idle: {
    FIND_MATCH: 'lobby',
  },
  lobby: {
    MATCH_FOUND: 'round',
    GO_HOME: 'idle',
  },
  round: {
    ANSWER: 'between_rounds',
    TIMER_END: 'between_rounds',
  },
  between_rounds: {
    NEXT_ROUND: 'round',
    FINISH_GAME: 'result',
  },
  result: {
    PLAY_AGAIN: 'lobby',
    GO_HOME: 'idle',
  },
  game_over: {
    PLAY_AGAIN: 'lobby',
    GO_HOME: 'idle',
  },
};

export function transition(current: GameState, event: GameEvent): GameState {
  const next = gameFSM[current][event];
  if (!next) {
    console.warn(`Invalid transition: ${current} + ${event}`);
    return current;
  }
  return next;
}