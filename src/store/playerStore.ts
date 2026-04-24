import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { calculateNewRating, getRatingChange } from '../algorithms/elo';

type MatchRecord = {
  date: string;
  won: boolean;
  ratingBefore: number;
  ratingAfter: number;
  ratingChange: number;
};

type PlayerStore = {
  username: string;
  rating: number;
  wins: number;
  losses: number;
  matchHistory: MatchRecord[];
  setUsername: (name: string) => void;
  recordMatch: (didWin: boolean, opponentRating: number) => void;
  loadFromStorage: () => Promise<void>;
};

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  username: 'player_one',
  rating: 1200,
  wins: 0,
  losses: 0,
  matchHistory: [],

  setUsername: (name: string) => {
    set({ username: name });
    AsyncStorage.setItem('username', name);
  },

  recordMatch: (didWin: boolean, opponentRating: number) => {
    const { rating, wins, losses, matchHistory } = get();
    const newRating = calculateNewRating(rating, opponentRating, didWin);
    const change = getRatingChange(rating, opponentRating, didWin);

    const record: MatchRecord = {
      date: new Date().toISOString(),
      won: didWin,
      ratingBefore: rating,
      ratingAfter: newRating,
      ratingChange: change,
    };

    const updated = {
      rating: newRating,
      wins: didWin ? wins + 1 : wins,
      losses: didWin ? losses : losses + 1,
      matchHistory: [record, ...matchHistory].slice(0, 20),
    };

    set(updated);

    AsyncStorage.setItem('playerData', JSON.stringify({
      ...updated,
      username: get().username,
    }));
  },

  loadFromStorage: async () => {
    try {
      const data = await AsyncStorage.getItem('playerData');
      if (data) {
        const parsed = JSON.parse(data);
        set(parsed);
      }
    } catch (e) {
      console.error('Failed to load player data', e);
    }
  },
}));