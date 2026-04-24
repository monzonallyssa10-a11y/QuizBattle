import React, { useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useGameStore } from '../../src/store/gameStore';
import { useMultiplayerStore } from '../../src/store/multiplayerStore';
import { ScoreBoard } from '../../src/components/ScoreBoard';
import { QuestionCard } from '../../src/components/QuestionCard';
import { TimerBar } from '../../src/components/TimerBar';
import { PixelButton } from '../../src/components/PixelButton';
import { useGameTimer } from '../../src/hooks/useGameTimer';
import { colors } from '../../src/theme/colors';

export default function BattleScreen() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const isMultiplayer = mode === 'multiplayer';

  // CPU mode
  const cpuStore = useGameStore();
  useGameTimer();

  // Multiplayer mode
  const { roomState, playerId, selectAnswer: mpSelectAnswer, useLifeline: mpUseLifeline, nextRound: mpNextRound } = useMultiplayerStore();

  // Watch multiplayer result state
  useEffect(() => {
    if (isMultiplayer && roomState?.status === 'result') {
      router.replace('/result?mode=multiplayer');
    }
  }, [roomState?.status]);

  // ── MULTIPLAYER BATTLE ──────────────────────────────────────
  if (isMultiplayer) {
    if (!roomState || !playerId) return null;

    const question = roomState.questions[roomState.currentRoundIndex];
    if (!question) return null;

    const myData = roomState[playerId];
    const opponentData = playerId === 'player1' ? roomState.player2 : roomState.player1;
    const bothAnswered = myData?.selectedAnswer !== null && opponentData?.selectedAnswer !== null;
    const isBetweenRounds = roomState.status === 'between_rounds';

    const eliminatedChoices = myData?.lifelineUsed
      ? question.choices.map((_, i) => i).filter(i => i !== question.correctIndex).slice(0, 2)
      : [];

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.inner}>
          <ScoreBoard
            playerScore={myData?.score ?? 0}
            opponentScore={opponentData?.score ?? 0}
            round={roomState.currentRoundIndex + 1}
            totalRounds={roomState.questions.length}
          />

          <TimerBar timeLeft={roomState.timeLeft} totalTime={15} />

   {(myData?.streak ?? 0) >= 2 && (
  <View style={styles.streakRow}>
    <Text style={styles.streakText}>🔥 STREAK x{myData?.streak}</Text>
                                                      {/* ☝️ add ?. diri */}
  </View>
)}

          {/* Opponent status */}
          <View style={styles.opponentStatus}>
            <Text style={styles.opponentName}>🧑 {opponentData?.username ?? 'Opponent'}</Text>
            <Text style={[styles.opponentAnswer, { color: opponentData?.selectedAnswer !== null ? colors.correct : colors.gold }]}>
              {opponentData?.selectedAnswer !== null ? '✓ Answered' : '⏳ Thinking...'}
            </Text>
          </View>

          <QuestionCard
            question={question}
            selectedAnswer={myData?.selectedAnswer ?? null}
            eliminatedChoices={eliminatedChoices}
            onSelect={mpSelectAnswer}
          />

          <View style={styles.actionRow}>
            {!myData?.lifelineUsed && myData?.selectedAnswer === null && (
              <TouchableOpacity style={styles.lifelineBtn} onPress={mpUseLifeline}>
                <Text style={styles.lifelineText}>💡 LIFELINE</Text>
                <Text style={styles.lifelineSub}>removes 2 wrong, -50% pts</Text>
              </TouchableOpacity>
            )}
          </View>

          {isBetweenRounds && (
            <PixelButton
              label={roomState.currentRoundIndex >= roomState.questions.length - 1 ? '► SEE RESULTS' : '► NEXT ROUND'}
              onPress={mpNextRound}
              style={{ marginTop: 8 }}
            />
          )}
        </View>
      </SafeAreaView>
    );
  }

  // ── CPU BATTLE ─────────────────────────────────────────────
  const {
    questions,
    currentRoundIndex,
    playerScore,
    opponentScore,
    playerStreak,
    timeLeft,
    selectedAnswer,
    lifelineUsed,
    eliminatedChoices,
    selectAnswer,
    nextRound,
    useLifeline,
  } = cpuStore;

  const question = questions[currentRoundIndex];
  if (!question) return null;

  const handleNext = () => {
    if (currentRoundIndex >= questions.length - 1) {
      router.replace('/result');
    } else {
      nextRound();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <ScoreBoard
          playerScore={playerScore}
          opponentScore={opponentScore}
          round={currentRoundIndex + 1}
          totalRounds={questions.length}
        />

        <TimerBar timeLeft={timeLeft} totalTime={15} />

        {playerStreak >= 2 && (
          <View style={styles.streakRow}>
            <Text style={styles.streakText}>
              🔥 STREAK x{playerStreak}  +{Math.round((playerStreak >= 4 ? 2 : playerStreak >= 3 ? 1.5 : 1.2) * 100 - 100)}% bonus
            </Text>
          </View>
        )}

        <QuestionCard
          question={question}
          selectedAnswer={selectedAnswer}
          eliminatedChoices={eliminatedChoices}
          onSelect={selectAnswer}
        />

        <View style={styles.actionRow}>
          {!lifelineUsed && selectedAnswer === null && (
            <TouchableOpacity style={styles.lifelineBtn} onPress={useLifeline}>
              <Text style={styles.lifelineText}>💡 LIFELINE</Text>
              <Text style={styles.lifelineSub}>removes 2 wrong, -50% pts</Text>
            </TouchableOpacity>
          )}
          {lifelineUsed && selectedAnswer === null && (
            <Text style={styles.lifelineUsedText}>💡 Lifeline used</Text>
          )}
        </View>

        {selectedAnswer !== null && (
          <PixelButton
            label={currentRoundIndex >= questions.length - 1 ? '► SEE RESULTS' : '► NEXT ROUND'}
            onPress={handleNext}
            style={{ marginTop: 8 }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  inner: { flex: 1, padding: 16 },
  streakRow: {
    backgroundColor: '#33220044',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.gold,
  },
  streakText: { color: colors.gold, fontFamily: 'monospace', fontSize: 11 },
  opponentStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  opponentName: { color: colors.white, fontFamily: 'monospace', fontSize: 11 },
  opponentAnswer: { fontFamily: 'monospace', fontSize: 10 },
  actionRow: { marginTop: 8, alignItems: 'center' },
  lifelineBtn: {
    borderWidth: 1,
    borderColor: colors.primaryDark,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  lifelineText: { color: colors.primary, fontFamily: 'monospace', fontSize: 11 },
  lifelineSub: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 9, marginTop: 2 },
  lifelineUsedText: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 10 },
});