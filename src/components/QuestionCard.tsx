import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Question } from '../data/questions';
import { colors } from '../theme/colors';

type Props = {
  question: Question;
  selectedAnswer: number | null;
  eliminatedChoices: number[];
  onSelect: (index: number) => void;
};

export function QuestionCard({ question, selectedAnswer, eliminatedChoices, onSelect }: Props) {
  const getChoiceStyle = (index: number) => {
    if (eliminatedChoices.includes(index)) return styles.eliminated;
    if (selectedAnswer === null) return styles.choice;
    if (index === question.correctIndex) return styles.correct;
    if (index === selectedAnswer) return styles.wrong;
    return styles.choice;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.questionText}>{question.question}</Text>
      <View style={styles.choices}>
        {question.choices.map((choice, index) => (
          <TouchableOpacity
            key={index}
            style={getChoiceStyle(index)}
            onPress={() => selectedAnswer === null && !eliminatedChoices.includes(index) && onSelect(index)}
            disabled={selectedAnswer !== null || eliminatedChoices.includes(index)}
          >
            <Text style={styles.choiceLabel}>
              {String.fromCharCode(65 + index)}. {choice}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  questionText: {
    color: colors.white,
    fontFamily: 'monospace',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 16,
  },
  choices: { gap: 8 },
  choice: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  correct: {
    backgroundColor: '#1e3f1e',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.correct,
  },
  wrong: {
    backgroundColor: '#3f1e1e',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.wrong,
  },
  eliminated: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    opacity: 0.3,
  },
  choiceLabel: {
    color: colors.white,
    fontFamily: 'monospace',
    fontSize: 11,
  },
});