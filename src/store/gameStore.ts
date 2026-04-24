import { create } from 'zustand';
import { GameState, GameEvent, transition } from '../algorithms/fsm';
import { Question, getRandomQuestions } from '../data/questions';
import { calculateScore, applyLifeline } from '../algorithms/scoring';

type RoundResult = {
  questionId: string;
  playerCorrect: boolean;
  opponentCorrect: boolean;
  pointsEarned: number;
};

type GameStore = {
  // state machine
  gameState: GameState;
  dispatch: (event: GameEvent) => void;

  // players
  playerScore: number;
  opponentScore: number;
  playerStreak: number;

  // rounds
  questions: Question[];
  currentRoundIndex: number;
  roundResults: RoundResult[];
  timeLeft: number;
  selectedAnswer: number | null;
  lifelineUsed: boolean;
  eliminatedChoices: number[];

  // actions
  startGame: (aiQuestions?: Question[]) => void;
  selectAnswer: (index: number) => void;
  tickTimer: () => void;
  nextRound: () => void;
  useLifeline: () => void;
  resetGame: () => void;
};

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: 'idle',
  playerScore: 0,
  opponentScore: 0,
  playerStreak: 0,
  questions: [],
  currentRoundIndex: 0,
  roundResults: [],
  timeLeft: 15,
  selectedAnswer: null,
  lifelineUsed: false,
  eliminatedChoices: [],

  dispatch: (event: GameEvent) => {
    const { gameState } = get();
    const next = transition(gameState, event);
    set({ gameState: next });
  },

  // Now accepts optional AI-generated questions
  // If provided, use them; otherwise fall back to local random questions
  startGame: (aiQuestions?: Question[]) => {
    const questions = aiQuestions ?? getRandomQuestions(10);
    set({
      questions,
      currentRoundIndex: 0,
      playerScore: 0,
      opponentScore: 0,
      playerStreak: 0,
      roundResults: [],
      timeLeft: 15,
      selectedAnswer: null,
      lifelineUsed: false,
      eliminatedChoices: [],
      gameState: 'round',
    });
  },

  selectAnswer: (index: number) => {
    const {
      questions,
      currentRoundIndex,
      playerStreak,
      timeLeft,
      lifelineUsed,
      roundResults,
    } = get();

    const question = questions[currentRoundIndex];
    const isCorrect = index === question.correctIndex;

    // simulate opponent (random chance)
    const opponentCorrect = Math.random() > 0.45;
    const opponentPoints = opponentCorrect
      ? calculateScore(true, Math.floor(Math.random() * 15), 15, 0)
      : 0;

    let points = calculateScore(isCorrect, timeLeft, 15, playerStreak);
    points = applyLifeline(points, lifelineUsed);

    const result: RoundResult = {
      questionId: question.id,
      playerCorrect: isCorrect,
      opponentCorrect,
      pointsEarned: points,
    };

    set(state => ({
      selectedAnswer: index,
      playerScore: state.playerScore + points,
      opponentScore: state.opponentScore + opponentPoints,
      playerStreak: isCorrect ? state.playerStreak + 1 : 0,
      roundResults: [...state.roundResults, result],
      gameState: 'between_rounds',
    }));
  },

  tickTimer: () => {
    const { timeLeft, selectedAnswer } = get();
    if (selectedAnswer !== null) return;
    if (timeLeft <= 0) {
      get().selectAnswer(-1);
      return;
    }
    set(state => ({ timeLeft: state.timeLeft - 1 }));
  },

  nextRound: () => {
    const { currentRoundIndex, questions } = get();
    const isLastRound = currentRoundIndex >= questions.length - 1;

    if (isLastRound) {
      set({ gameState: 'result' });
    } else {
      set({
        currentRoundIndex: currentRoundIndex + 1,
        timeLeft: 15,
        selectedAnswer: null,
        lifelineUsed: false,
        eliminatedChoices: [],
        gameState: 'round',
      });
    }
  },

  useLifeline: () => {
    const { questions, currentRoundIndex, lifelineUsed } = get();
    if (lifelineUsed) return;

    const question = questions[currentRoundIndex];
    const wrongIndices = question.choices
      .map((_, i) => i)
      .filter(i => i !== question.correctIndex)
      .slice(0, 2);

    set({ lifelineUsed: true, eliminatedChoices: wrongIndices });
  },

  resetGame: () => {
    set({
      gameState: 'idle',
      playerScore: 0,
      opponentScore: 0,
      playerStreak: 0,
      questions: [],
      currentRoundIndex: 0,
      roundResults: [],
      timeLeft: 15,
      selectedAnswer: null,
      lifelineUsed: false,
      eliminatedChoices: [],
    });
  },
}));