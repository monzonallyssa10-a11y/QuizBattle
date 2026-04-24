import React, { useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { usePlayerStore } from '../src/store/playerStore';
import { PixelButton } from '../src/components/PixelButton';
import { colors } from '../src/theme/colors';

export default function HomeScreen() {
  const router = useRouter();
  const { username, rating, wins, losses, loadFromStorage } = usePlayerStore();

  useEffect(() => {
    loadFromStorage();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.title}>QUIZ</Text>
        <Text style={styles.titleAccent}>BATTLE</Text>
        <Text style={styles.subtitle}>— insert coin to play —</Text>

        <View style={styles.avatarRow}>
          <View style={styles.playerCard}>
            <Text style={styles.avatarEmoji}>🧙</Text>
            <Text style={styles.playerName}>YOU</Text>
          </View>
          <Text style={styles.vs}>VS</Text>
          <View style={[styles.playerCard, { borderColor: colors.opponent }]}>
            <Text style={styles.avatarEmoji}>🤖</Text>
            <Text style={[styles.playerName, { color: colors.opponent }]}>CPU</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{rating}</Text>
            <Text style={styles.statLabel}>ELO</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.correct }]}>{wins}</Text>
            <Text style={styles.statLabel}>WINS</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.wrong }]}>{losses}</Text>
            <Text style={styles.statLabel}>LOSSES</Text>
          </View>
        </View>

        <PixelButton
          label="► FIND MATCH"
          onPress={() => router.push('/lobby')}
          style={styles.btn}
        />
        <PixelButton
          label="LEADERBOARD"
          onPress={() => router.push('/leaderboard')}
          variant="secondary"
          style={styles.btn}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  inner: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontFamily: 'monospace', fontSize: 28, color: colors.primary, letterSpacing: 4 },
  titleAccent: { fontFamily: 'monospace', fontSize: 28, color: colors.accent, letterSpacing: 4, marginBottom: 8 },
  subtitle: { color: colors.textMuted, fontSize: 11, fontFamily: 'monospace', marginBottom: 32 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 32 },
  playerCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.primary,
    width: 80,
  },
  avatarEmoji: { fontSize: 28 },
  playerName: { color: colors.primary, fontFamily: 'monospace', fontSize: 9, marginTop: 4 },
  vs: { color: colors.accent, fontFamily: 'monospace', fontSize: 18, fontWeight: 'bold' },
  statsRow: { flexDirection: 'row', gap: 24, marginBottom: 40 },
  stat: { alignItems: 'center' },
  statValue: { color: colors.gold, fontFamily: 'monospace', fontSize: 20 },
  statLabel: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 9, marginTop: 2 },
  btn: { width: '80%', marginBottom: 12 },
});