import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TextInput,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../../src/store/gameStore';
import { useMultiplayerStore } from '../../src/store/multiplayerStore';
import { PixelButton } from '../../src/components/PixelButton';
import { colors } from '../../src/theme/colors';
import { Question } from '../../src/data/questions';

// API key loaded from .env — never hardcode secrets in source
const OPENROUTER_API_KEY = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY ?? '';

async function generateQuestionsFromAI(topic: string): Promise<Question[]> {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'google/gemma-3-4b-it:free',
      messages: [{
        role: 'user',
        content: `Generate exactly 10 quiz questions about: "${topic}".
Respond ONLY with a raw JSON array, no markdown, no backticks, no explanation.
Format: [{"id":"ai_1","question":"?","choices":["A","B","C","D"],"correctIndex":0,"category":"${topic}"}]
Make all 10 questions, vary the correctIndex.`,
      }],
    }),
  });

  const data = await response.json();
  if (!data.choices?.[0]) throw new Error('No response from AI');
  const text = data.choices[0].message.content;
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(clean);
}

type Mode = 'select' | 'cpu' | 'create' | 'join';

export default function LobbyScreen() {
  const router = useRouter();
  const startGame = useGameStore(s => s.startGame);
  const { createRoom, joinRoom, roomState, roomCode, playerId, isLoading, error, clearError, setReady } = useMultiplayerStore();

  const [mode, setMode] = useState<Mode>('select');
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<Question[] | null>(null);
  const [username, setUsername] = useState('');
  const [joinCode, setJoinCode] = useState('');

  React.useEffect(() => {
    if (roomState?.status === 'round') {
      router.push('/battle?mode=multiplayer');
    }
  }, [roomState?.status]);

  React.useEffect(() => {
    if (error) {
      Alert.alert('Error', error, [{ text: 'OK', onPress: clearError }]);
    }
  }, [error]);

  const handleGenerate = async () => {
    if (!topic.trim()) { Alert.alert('Enter a topic first!'); return; }
    setIsGenerating(true);
    setGeneratedQuestions(null);
    try {
      const questions = await generateQuestionsFromAI(topic.trim());
      setGeneratedQuestions(questions);
    } catch (e) {
      Alert.alert('Error', 'Failed to generate questions. Try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartCPU = () => {
    if (!generatedQuestions) return;
    startGame(generatedQuestions);
    router.push('/battle');
  };

  const handleCreateRoom = async () => {
    if (!username.trim()) { Alert.alert('Enter your username!'); return; }
    if (!generatedQuestions) { Alert.alert('Generate questions first!'); return; }
    await createRoom(username.trim(), generatedQuestions);
  };

  const handleJoinRoom = async () => {
    if (!username.trim()) { Alert.alert('Enter your username!'); return; }
    if (!joinCode.trim()) { Alert.alert('Enter room code!'); return; }
    const success = await joinRoom(joinCode.trim(), username.trim());
    if (success) setMode('join');
  };

  const handleReady = async () => {
    await setReady();
    if (roomState?.player2 && roomState.player1.ready) {
      const { update } = await import('firebase/database');
      const { ref } = await import('firebase/database');
      const { db } = await import('../../src/config/firebase');
      await update(ref(db, `rooms/${roomCode}`), { status: 'round' });
    }
  };

  // ─── SELECT MODE ───────────────────────────────────────────
  if (mode === 'select') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.inner}>
          <Text style={styles.title}>WAITING ROOM</Text>
          <Text style={styles.subtitle}>Choose game mode</Text>

          <TouchableOpacity style={styles.modeCard} onPress={() => setMode('cpu')}>
            <Text style={styles.modeEmoji}>🤖</Text>
            <View>
              <Text style={styles.modeName}>VS CPU</Text>
              <Text style={styles.modeSub}>Battle against AI opponent</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.modeCard, { borderColor: colors.accent }]} onPress={() => setMode('create')}>
            <Text style={styles.modeEmoji}>👥</Text>
            <View>
              <Text style={[styles.modeName, { color: colors.accent }]}>VS PLAYER</Text>
              <Text style={styles.modeSub}>Battle a real opponent online</Text>
            </View>
          </TouchableOpacity>

          <PixelButton label="← BACK" onPress={() => router.back()} variant="secondary" style={{ marginTop: 16 }} />
        </View>
      </SafeAreaView>
    );
  }

  // ─── CPU MODE ──────────────────────────────────────────────
  if (mode === 'cpu') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.inner}>
          <Text style={styles.title}>VS CPU</Text>

          <View style={styles.topicSection}>
            <Text style={styles.topicLabel}>🤖 AI QUESTION GENERATOR</Text>
            <TextInput
              style={styles.topicInput}
              placeholder="Enter any topic..."
              placeholderTextColor={colors.textMuted}
              value={topic}
              onChangeText={setTopic}
              editable={!isGenerating}
            />
            <PixelButton
              label={isGenerating ? '⏳ GENERATING...' : '✨ GENERATE 10 QUESTIONS'}
              onPress={handleGenerate}
              disabled={isGenerating || !topic.trim()}
              style={styles.generateBtn}
            />
            {isGenerating && (
              <View style={styles.loadingRow}>
                <ActivityIndicator color={colors.primary} size="small" />
                <Text style={styles.loadingText}>AI is creating questions about "{topic}"...</Text>
              </View>
            )}
            {generatedQuestions && (
              <View style={styles.successRow}>
                <Text style={styles.successText}>✅ {generatedQuestions.length} questions ready!</Text>
              </View>
            )}
          </View>

          <PixelButton label="► START BATTLE" onPress={handleStartCPU} disabled={!generatedQuestions} style={styles.btn} />
          <PixelButton label="← BACK" onPress={() => setMode('select')} variant="secondary" style={styles.btn} />
        </View>
      </SafeAreaView>
    );
  }

  // ─── CREATE ROOM ───────────────────────────────────────────
  if (mode === 'create') {
    if (roomCode && playerId === 'player1') {
      const p2 = roomState?.player2;
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.inner}>
            <Text style={styles.title}>ROOM CREATED</Text>

            <View style={styles.roomCodeBox}>
              <Text style={styles.roomCodeLabel}>SHARE THIS CODE</Text>
              <Text style={styles.roomCodeText}>{roomCode}</Text>
            </View>

            <View style={styles.playerSlot}>
              <Text style={styles.emoji}>🧙</Text>
              <View>
                <Text style={styles.slotName}>{roomState?.player1.username}</Text>
                <Text style={styles.slotSub}>HOST</Text>
              </View>
              <View style={styles.readyBadge}>
                <Text style={styles.readyText}>YOU</Text>
              </View>
            </View>

            <View style={[styles.playerSlot, { opacity: p2 ? 1 : 0.5 }]}>
              <Text style={styles.emoji}>{p2 ? '🧑' : '❓'}</Text>
              <View>
                <Text style={styles.slotName}>{p2 ? p2.username : 'Waiting for player...'}</Text>
                <Text style={styles.slotSub}>{p2 ? 'JOINED' : 'Share the code!'}</Text>
              </View>
              {p2 && (
                <View style={[styles.readyBadge, { backgroundColor: '#1e3f1e' }]}>
                  <Text style={[styles.readyText, { color: colors.correct }]}>READY</Text>
                </View>
              )}
            </View>

            {!p2 && (
              <View style={styles.loadingRow}>
                <ActivityIndicator color={colors.primary} size="small" />
                <Text style={styles.loadingText}>Waiting for opponent to join...</Text>
              </View>
            )}

            {p2 && (
              <PixelButton label="► START GAME" onPress={handleReady} style={styles.btn} />
            )}

            <PixelButton label="← CANCEL" onPress={() => { useMultiplayerStore.getState().leaveRoom(); setMode('select'); }} variant="secondary" style={styles.btn} />
          </View>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.inner}>
          <Text style={styles.title}>CREATE ROOM</Text>

          <View style={styles.topicSection}>
            <Text style={styles.topicLabel}>YOUR USERNAME</Text>
            <TextInput
              style={styles.topicInput}
              placeholder="Enter username..."
              placeholderTextColor={colors.textMuted}
              value={username}
              onChangeText={setUsername}
            />
          </View>

          <View style={styles.topicSection}>
            <Text style={styles.topicLabel}>🤖 AI QUESTION GENERATOR</Text>
            <TextInput
              style={styles.topicInput}
              placeholder="Enter any topic..."
              placeholderTextColor={colors.textMuted}
              value={topic}
              onChangeText={setTopic}
              editable={!isGenerating}
            />
            <PixelButton
              label={isGenerating ? '⏳ GENERATING...' : '✨ GENERATE 10 QUESTIONS'}
              onPress={handleGenerate}
              disabled={isGenerating || !topic.trim()}
              style={styles.generateBtn}
            />
            {isGenerating && (
              <View style={styles.loadingRow}>
                <ActivityIndicator color={colors.primary} size="small" />
                <Text style={styles.loadingText}>Generating questions...</Text>
              </View>
            )}
            {generatedQuestions && (
              <View style={styles.successRow}>
                <Text style={styles.successText}>✅ {generatedQuestions.length} questions ready!</Text>
              </View>
            )}
          </View>

          <PixelButton
            label={isLoading ? '⏳ CREATING...' : '► CREATE ROOM'}
            onPress={handleCreateRoom}
            disabled={isLoading || !username.trim() || !generatedQuestions}
            style={styles.btn}
          />

          <Text style={styles.orText}>— OR —</Text>

          <PixelButton label="JOIN EXISTING ROOM" onPress={() => setMode('join')} variant="secondary" style={styles.btn} />
          <PixelButton label="← BACK" onPress={() => setMode('select')} variant="secondary" style={styles.btn} />
        </View>
      </SafeAreaView>
    );
  }

  // ─── JOIN ROOM ─────────────────────────────────────────────
  if (mode === 'join') {
    if (roomCode && playerId === 'player2') {
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.inner}>
            <Text style={styles.title}>JOINED ROOM</Text>
            <Text style={styles.roomCodeText}>{roomCode}</Text>

            <View style={styles.playerSlot}>
              <Text style={styles.emoji}>🧙</Text>
              <View>
                <Text style={styles.slotName}>{roomState?.player1.username ?? 'Host'}</Text>
                <Text style={styles.slotSub}>HOST</Text>
              </View>
            </View>

            <View style={styles.playerSlot}>
              <Text style={styles.emoji}>🧑</Text>
              <View>
                <Text style={styles.slotName}>{roomState?.player2?.username ?? username}</Text>
                <Text style={styles.slotSub}>YOU</Text>
              </View>
              <View style={[styles.readyBadge, { backgroundColor: '#1e3f1e' }]}>
                <Text style={[styles.readyText, { color: colors.correct }]}>READY</Text>
              </View>
            </View>

            <View style={styles.loadingRow}>
              <ActivityIndicator color={colors.primary} size="small" />
              <Text style={styles.loadingText}>Waiting for host to start...</Text>
            </View>

            <PixelButton label="← LEAVE" onPress={() => { useMultiplayerStore.getState().leaveRoom(); setMode('select'); }} variant="secondary" style={{ marginTop: 16 }} />
          </View>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.inner}>
          <Text style={styles.title}>JOIN ROOM</Text>

          <View style={styles.topicSection}>
            <Text style={styles.topicLabel}>YOUR USERNAME</Text>
            <TextInput
              style={styles.topicInput}
              placeholder="Enter username..."
              placeholderTextColor={colors.textMuted}
              value={username}
              onChangeText={setUsername}
            />
          </View>

          <View style={styles.topicSection}>
            <Text style={styles.topicLabel}>ROOM CODE</Text>
            <TextInput
              style={[styles.topicInput, { fontSize: 24, textAlign: 'center', letterSpacing: 8 }]}
              placeholder="1234"
              placeholderTextColor={colors.textMuted}
              value={joinCode}
              onChangeText={setJoinCode}
              keyboardType="number-pad"
              maxLength={4}
            />
          </View>

          <PixelButton
            label={isLoading ? '⏳ JOINING...' : '► JOIN ROOM'}
            onPress={handleJoinRoom}
            disabled={isLoading || !username.trim() || joinCode.length !== 4}
            style={styles.btn}
          />
          <PixelButton label="← BACK" onPress={() => setMode('select')} variant="secondary" style={styles.btn} />
        </View>
      </SafeAreaView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  inner: { flex: 1, padding: 24, paddingTop: 40 },
  title: { fontFamily: 'monospace', fontSize: 16, color: colors.primary, letterSpacing: 2, textAlign: 'center', marginBottom: 8 },
  subtitle: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 10, textAlign: 'center', marginBottom: 24 },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    gap: 16,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  modeEmoji: { fontSize: 36 },
  modeName: { color: colors.primary, fontFamily: 'monospace', fontSize: 14, fontWeight: 'bold' },
  modeSub: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 9, marginTop: 4 },
  roomCodeBox: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  roomCodeLabel: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 9, marginBottom: 8, letterSpacing: 2 },
  roomCodeText: { color: colors.accent, fontFamily: 'monospace', fontSize: 36, fontWeight: 'bold', letterSpacing: 8, textAlign: 'center' },
  topicSection: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topicLabel: { color: colors.primary, fontFamily: 'monospace', fontSize: 10, marginBottom: 8, letterSpacing: 1 },
  topicInput: {
    backgroundColor: colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.white,
    fontFamily: 'monospace',
    fontSize: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  generateBtn: { marginBottom: 0 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  loadingText: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 9, flex: 1 },
  successRow: { marginTop: 10, backgroundColor: '#1e3f1e', borderRadius: 6, padding: 8 },
  successText: { color: colors.correct, fontFamily: 'monospace', fontSize: 9, textAlign: 'center' },
  playerSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    gap: 12,
  },
  emoji: { fontSize: 28 },
  slotName: { color: colors.white, fontFamily: 'monospace', fontSize: 12 },
  slotSub: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 9, marginTop: 2 },
  readyBadge: { marginLeft: 'auto', backgroundColor: '#1e3f1e', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  readyText: { color: colors.correct, fontFamily: 'monospace', fontSize: 9 },
  orText: { color: colors.textMuted, fontFamily: 'monospace', fontSize: 9, textAlign: 'center', marginVertical: 8 },
  btn: { marginBottom: 12 },
});
