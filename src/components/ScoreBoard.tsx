import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  playerScore: number;
  opponentScore: number;
  round: number;
  totalRounds: number;
};

export function ScoreBoard({ playerScore, opponentScore, round, totalRounds }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.side}>
        <Text style={styles.emoji}>🧙</Text>
        <Text style={styles.name}>YOU</Text>
        <Text style={styles.score}>{playerScore}</Text>
      </View>
      <View style={styles.middle}>
        <Text style={styles.roundText}>R{round}/{totalRounds}</Text>
        <Text style={styles.vs}>VS</Text>
      </View>
      <View style={styles.side}>
        <Text style={styles.emoji}>🤖</Text>
        <Text style={styles.name}>CPU</Text>
        <Text style={styles.score}>{opponentScore}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  side: { alignItems: 'center', flex: 1 },
  middle: { alignItems: 'center' },
  emoji: { fontSize: 24 },
  name: { color: colors.primary, fontFamily: 'monospace', fontSize: 10, marginTop: 2 },
  score: { color: colors.gold, fontFamily: 'monospace', fontSize: 18, marginTop: 2 },
  roundText: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 9 },
  vs: { color: colors.accent, fontFamily: 'monospace', fontSize: 14, fontWeight: 'bold' },
});