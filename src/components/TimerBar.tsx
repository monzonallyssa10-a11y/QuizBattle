import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  timeLeft: number;
  totalTime: number;
};

export function TimerBar({ timeLeft, totalTime }: Props) {
  const animWidth = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(animWidth, {
      toValue: timeLeft / totalTime,
      duration: 900,
      useNativeDriver: false,
    }).start();
  }, [timeLeft]);

  const barColor = timeLeft > 8 ? colors.correct : timeLeft > 4 ? colors.gold : colors.wrong;

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.bar,
          {
            backgroundColor: barColor,
            flex: animWidth,
          },
        ]}
      />
      <Text style={styles.timeText}>{timeLeft}s</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 10,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 5,
    flexDirection: 'row',
    overflow: 'hidden',
    marginVertical: 8,
  },
  bar: {
    borderRadius: 5,
  },
  timeText: {
    position: 'absolute',
    right: 6,
    top: -4,
    fontSize: 10,
    color: colors.textMuted,
    fontFamily: 'monospace',
  },
});