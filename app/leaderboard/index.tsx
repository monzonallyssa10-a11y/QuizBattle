import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { usePlayerStore } from '../../src/store/playerStore';
import { PixelButton } from '../../src/components/PixelButton';
import { colors } from '../../src/theme/colors';
import { db } from '../../src/config/firebase';
import { ref, onValue, set } from 'firebase/database';

type LeaderboardEntry = {
  rank: number;
  name: string;
  rating: number;
  wins: number;
};

export default function LeaderboardScreen() {
  const router = useRouter();
  const { username, rating, wins } = usePlayerStore();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Push current player data to Firebase leaderboard
  useEffect(() => {
    if (!username) return;
    const playerRef = ref(db, `leaderboard/${username}`);
    set(playerRef, { name: username, rating, wins });
  }, [username, rating, wins]);

  // Listen to leaderboard in real-time
  useEffect(() => {
    const lbRef = ref(db, 'leaderboard');
    const unsub = onValue(lbRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val() as Record<string, { name: string; rating: number; wins: number }>;
        const sorted = Object.values(data)
          .sort((a, b) => b.rating - a.rating)
          .slice(0, 10)
          .map((entry, i) => ({ ...entry, rank: i + 1 }));
        setEntries(sorted);
      } else {
        setEntries([]);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.title}>LEADERBOARD</Text>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.loadingText}>Loading rankings...</Text>
          </View>
        ) : entries.length === 0 ? (
          <Text style={styles.emptyText}>No players yet. Play a match to appear here!</Text>
        ) : (
          <FlatList
            data={entries}
            keyExtractor={item => item.rank.toString()}
            renderItem={({ item }) => (
              <View style={[styles.row, item.name === username && styles.rowHighlight]}>
                <Text style={styles.rank}>#{item.rank}</Text>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.rating}>{item.rating}</Text>
                <Text style={styles.wins}>{item.wins}W</Text>
              </View>
            )}
            style={{ marginBottom: 24 }}
          />
        )}

        <PixelButton label="← BACK" onPress={() => router.back()} variant="secondary" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  inner: { flex: 1, padding: 24, paddingTop: 40 },
  title: { fontFamily: 'monospace', fontSize: 16, color: colors.primary, letterSpacing: 2, textAlign: 'center', marginBottom: 24 },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 10 },
  emptyText: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 11, textAlign: 'center', marginTop: 40 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  rowHighlight: { borderWidth: 1, borderColor: colors.primary },
  rank: { color: colors.gold, fontFamily: 'monospace', fontSize: 13, width: 30 },
  name: { color: colors.white, fontFamily: 'monospace', fontSize: 11, flex: 1 },
  rating: { color: colors.primary, fontFamily: 'monospace', fontSize: 12 },
  wins: { color: colors.correct, fontFamily: 'monospace', fontSize: 11, width: 36, textAlign: 'right' },
});
