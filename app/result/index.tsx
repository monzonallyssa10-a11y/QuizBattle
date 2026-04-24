import React, { useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useGameStore } from '../../src/store/gameStore';
import { useMultiplayerStore } from '../../src/store/multiplayerStore';
import { usePlayerStore } from '../../src/store/playerStore';
import { PixelButton } from '../../src/components/PixelButton';
import { colors } from '../../src/theme/colors';

export default function ResultScreen() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const isMultiplayer = mode === 'multiplayer';

  // CPU stores
  const { playerScore: cpuPlayerScore, opponentScore: cpuOpponentScore, roundResults, resetGame } = useGameStore();
  const { rating, recordMatch } = usePlayerStore();

  // Multiplayer store
  const { roomState, playerId, leaveRoom } = useMultiplayerStore();

  // Determine scores based on mode
  const playerScore = isMultiplayer
    ? (playerId && roomState ? (roomState[playerId] as any)?.score ?? 0 : 0)
    : cpuPlayerScore;

  const opponentScore = isMultiplayer
    ? (playerId && roomState
        ? (playerId === 'player1' ? roomState.player2?.score ?? 0 : roomState.player1.score)
        : 0)
    : cpuOpponentScore;

  const opponentUsername = isMultiplayer
    ? (playerId === 'player1' ? roomState?.player2?.username : roomState?.player1?.username) ?? 'Opponent'
    : 'CPU';

  const didWin = playerScore > opponentScore;
  const opponentRating = 1180;

  useEffect(() => {
    recordMatch(didWin, opponentRating);
  }, []);

  const correctCount = isMultiplayer ? 0 : roundResults.filter(r => r.playerCorrect).length;

  const handlePlayAgain = () => {
    if (isMultiplayer) {
      leaveRoom();
    } else {
      resetGame();
    }
    router.replace('/lobby');
  };

  const handleHome = () => {
    if (isMultiplayer) {
      leaveRoom();
    } else {
      resetGame();
    }
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.inner}>
        <Text style={styles.gameOver}>GAME OVER</Text>
        <Text style={styles.trophy}>{didWin ? '🏆' : '💀'}</Text>
        <Text style={[styles.result, { color: didWin ? colors.correct : colors.wrong }]}>
          {didWin ? 'YOU WIN!' : 'YOU LOSE!'}
        </Text>

        <View style={styles.statsCard}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Your score</Text>
            <Text style={styles.statValue}>{playerScore}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>{opponentUsername} score</Text>
            <Text style={styles.statValue}>{opponentScore}</Text>
          </View>
          {!isMultiplayer && (
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Correct answers</Text>
              <Text style={styles.statValue}>{correctCount}/5</Text>
            </View>
          )}
        </View>

        <View style={styles.eloCard}>
          <Text style={styles.eloTitle}>ELO RATING</Text>
          <View style={styles.eloRow}>
            <Text style={styles.eloOld}>{rating}</Text>
            <Text style={styles.eloArrow}>→</Text>
            <Text style={[styles.eloNew, { color: didWin ? colors.correct : colors.wrong }]}>
              {usePlayerStore.getState().rating}
            </Text>
          </View>
        </View>

        {!isMultiplayer && roundResults.length > 0 && (
          <View style={styles.roundSummary}>
            <Text style={styles.summaryTitle}>ROUND SUMMARY</Text>
            {roundResults.map((r, i) => (
              <View key={i} style={styles.roundRow}>
                <Text style={styles.roundNum}>R{i + 1}</Text>
                <Text style={[styles.roundResult, { color: r.playerCorrect ? colors.correct : colors.wrong }]}>
                  {r.playerCorrect ? '✓ +' + r.pointsEarned : '✗ +0'}
                </Text>
                <Text style={styles.roundOpponent}>
                  CPU: {r.opponentCorrect ? '✓' : '✗'}
                </Text>
              </View>
            ))}
          </View>
        )}

        <PixelButton label="► PLAY AGAIN" onPress={handlePlayAgain} style={styles.btn} />
        <PixelButton label="← HOME" onPress={handleHome} variant="secondary" style={styles.btn} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  inner: { padding: 24, alignItems: 'center' },
  gameOver: { fontFamily: 'monospace', fontSize: 16, color: colors.gold, letterSpacing: 3, marginBottom: 8 },
  trophy: { fontSize: 56, marginBottom: 8 },
  result: { fontFamily: 'monospace', fontSize: 20, letterSpacing: 2, marginBottom: 24 },
  statsCard: { backgroundColor: colors.surface, borderRadius: 12, padding: 16, width: '100%', marginBottom: 12 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.border },
  statLabel: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 11 },
  statValue: { color: colors.white, fontFamily: 'monospace', fontSize: 13 },
  eloCard: { backgroundColor: colors.surface, borderRadius: 12, padding: 16, width: '100%', marginBottom: 12, alignItems: 'center' },
  eloTitle: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 9, marginBottom: 8 },
  eloRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  eloOld: { color: colors.textSecondary, fontFamily: 'monospace', fontSize: 18 },
  eloArrow: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 16 },
  eloNew: { fontFamily: 'monospace', fontSize: 22 },
  roundSummary: { backgroundColor: colors.surface, borderRadius: 12, padding: 16, width: '100%', marginBottom: 24 },
  summaryTitle: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 9, marginBottom: 10 },
  roundRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  roundNum: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 11, width: 30 },
  roundResult: { fontFamily: 'monospace', fontSize: 11 },
  roundOpponent: { color: colors.textSecondary, fontFamily: 'monospace', fontSize: 11 },
  btn: { width: '100%', marginBottom: 10 },
});
