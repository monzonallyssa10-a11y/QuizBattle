import { create } from 'zustand';
import { db } from '../config/firebase';
import {
  ref,
  set as firebaseSet,
  get as firebaseGet,
  update,
  onValue,
  off,
  remove,
} from 'firebase/database';
import { Question, getRandomQuestions } from '../data/questions';

export type PlayerData = {
  username: string;
  score: number;
  streak: number;
  selectedAnswer: number | null;
  lifelineUsed: boolean;
  ready: boolean;
};

export type RoomState = {
  roomCode: string;
  status: 'waiting' | 'round' | 'between_rounds' | 'result';
  questions: Question[];
  currentRoundIndex: number;
  timeLeft: number;
  player1: PlayerData;
  player2: PlayerData | null;
  hostId: string;
};

type MultiplayerStore = {
  roomCode: string | null;
  isHost: boolean;
  playerId: 'player1' | 'player2' | null;
  roomState: RoomState | null;
  isLoading: boolean;
  error: string | null;

  createRoom: (username: string, questions: Question[]) => Promise<string>;
  joinRoom: (roomCode: string, username: string) => Promise<boolean>;
  setReady: () => Promise<void>;
  selectAnswer: (index: number) => Promise<void>;
  useLifeline: () => Promise<void>;
  nextRound: () => Promise<void>;
  listenToRoom: (roomCode: string) => void;
  leaveRoom: () => Promise<void>;
  clearError: () => void;
};

function generateRoomCode(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

const defaultPlayer = (username: string): PlayerData => ({
  username,
  score: 0,
  streak: 0,
  selectedAnswer: null,
  lifelineUsed: false,
  ready: false,
});

export const useMultiplayerStore = create<MultiplayerStore>((set, get) => ({
  roomCode: null,
  isHost: false,
  playerId: null,
  roomState: null,
  isLoading: false,
  error: null,

  createRoom: async (username: string, questions: Question[]) => {
    set({ isLoading: true, error: null });
    try {
      const roomCode = generateRoomCode();
      const roomData: RoomState = {
        roomCode,
        status: 'waiting',
        questions,
        currentRoundIndex: 0,
        timeLeft: 15,
        player1: defaultPlayer(username),
        player2: null,
        hostId: 'player1',
      };

      await firebaseSet(ref(db, `rooms/${roomCode}`), roomData);
      set({ roomCode, isHost: true, playerId: 'player1', isLoading: false });
      get().listenToRoom(roomCode);
      return roomCode;
    } catch (e: any) {
      set({ error: e.message, isLoading: false });
      return '';
    }
  },

  joinRoom: async (roomCode: string, username: string) => {
    set({ isLoading: true, error: null });
    try {
      const snapshot = await firebaseGet(ref(db, `rooms/${roomCode}`));
      if (!snapshot.exists()) {
        set({ error: 'Room not found!', isLoading: false });
        return false;
      }

      const room: RoomState = snapshot.val();
      if (room.player2 !== null) {
        set({ error: 'Room is full!', isLoading: false });
        return false;
      }

      await update(ref(db, `rooms/${roomCode}`), {
        player2: defaultPlayer(username),
      });

      set({ roomCode, isHost: false, playerId: 'player2', isLoading: false });
      get().listenToRoom(roomCode);
      return true;
    } catch (e: any) {
      set({ error: e.message, isLoading: false });
      return false;
    }
  },

  setReady: async () => {
    const { roomCode, playerId } = get();
    if (!roomCode || !playerId) return;
    await update(ref(db, `rooms/${roomCode}/${playerId}`), { ready: true });
  },

  selectAnswer: async (index: number) => {
    const { roomCode, playerId, roomState } = get();
    if (!roomCode || !playerId || !roomState) return;

    const player = roomState[playerId] as PlayerData;
    if (player.selectedAnswer !== null) return;

    const question = roomState.questions[roomState.currentRoundIndex];
    const isCorrect = index === question.correctIndex;

    const timeBonus = roomState.timeLeft;
    const streakMultiplier = player.streak >= 4 ? 2.0
      : player.streak >= 3 ? 1.5
      : player.streak >= 2 ? 1.2
      : 1.0;
    let points = isCorrect ? Math.floor((100 + timeBonus * 10) * streakMultiplier) : 0;
    if (player.lifelineUsed) points = Math.floor(points * 0.5);

    const newScore = player.score + points;
    const newStreak = isCorrect ? player.streak + 1 : 0;

    await update(ref(db, `rooms/${roomCode}/${playerId}`), {
      selectedAnswer: index,
      score: newScore,
      streak: newStreak,
    });

    const snapshot = await firebaseGet(ref(db, `rooms/${roomCode}`));
    const room: RoomState = snapshot.val();
    const otherPlayer = playerId === 'player1' ? room.player2 : room.player1;

    if (otherPlayer && otherPlayer.selectedAnswer !== null) {
      await update(ref(db, `rooms/${roomCode}`), { status: 'between_rounds' });
    }
  },

  useLifeline: async () => {
    const { roomCode, playerId, roomState } = get();
    if (!roomCode || !playerId || !roomState) return;

    const player = roomState[playerId] as PlayerData;
    if (player.lifelineUsed) return;

    await update(ref(db, `rooms/${roomCode}/${playerId}`), { lifelineUsed: true });
  },

  nextRound: async () => {
    const { roomCode, roomState, isHost } = get();
    if (!roomCode || !roomState || !isHost) return;

    const isLastRound = roomState.currentRoundIndex >= roomState.questions.length - 1;

    if (isLastRound) {
      await update(ref(db, `rooms/${roomCode}`), { status: 'result' });
    } else {
      await update(ref(db, `rooms/${roomCode}`), {
        currentRoundIndex: roomState.currentRoundIndex + 1,
        timeLeft: 15,
        status: 'round',
        'player1/selectedAnswer': null,
        'player2/selectedAnswer': null,
      });
    }
  },

  listenToRoom: (roomCode: string) => {
    const roomRef = ref(db, `rooms/${roomCode}`);
    onValue(roomRef, (snapshot) => {
      if (snapshot.exists()) {
        set({ roomState: snapshot.val() });
      }
    });
  },

  leaveRoom: async () => {
    const { roomCode, isHost } = get();
    if (roomCode && isHost) {
      await remove(ref(db, `rooms/${roomCode}`));
    }
    const roomRef = ref(db, `rooms/${roomCode}`);
    off(roomRef);
    set({ roomCode: null, isHost: false, playerId: null, roomState: null });
  },

  clearError: () => set({ error: null }),
}));