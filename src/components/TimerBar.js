// Animated Countdown Timer Bar Component
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Animated } from 'react-native';
import { Text } from 'react-native-paper';

/**
 * TimerBar - A horizontal countdown progress bar with color interpolation.
 * 
 * @param {number} duration - Quiz time limit in seconds.
 * @param {function} onTimeout - Callback when time reaches zero.
 * @param {boolean} active - Starts countdown on true, resets/freezes on false.
 */
export default function TimerBar({ duration = 20, onTimeout, active = true }) {
  const progressAnim = useRef(new Animated.Value(1)).current;
  const [secondsLeft, setSecondsLeft] = useState(duration);

  useEffect(() => {
    // Reset and stop animations if not active
    if (!active) {
      progressAnim.setValue(1);
      setSecondsLeft(duration);
      return;
    }

    // Initialize/Reset
    progressAnim.setValue(1);
    setSecondsLeft(duration);

    // Linear progress animation from full width (1) to zero (0)
    Animated.timing(progressAnim, {
      toValue: 0,
      duration: duration * 1000,
      useNativeDriver: false, // Width and color interpolation require JS driver
    }).start();

    // Secondary state-driven countdown text timer
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (onTimeout) {
            onTimeout();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
      progressAnim.stopAnimation();
    };
  }, [duration, active]);

  // Interpolate color from Green (safe) -> Orange (warning) -> Red (urgent)
  const barColor = progressAnim.interpolate({
    inputRange: [0, 0.25, 0.5, 1],
    outputRange: ['#FF5B5B', '#FFB300', '#00D9A5', '#00D9A5'],
  });

  // Interpolate width percentage
  const barWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={[
          styles.labelText, 
          secondsLeft <= 5 ? styles.urgentText : null
        ]}>
          {secondsLeft <= 5 ? '⚠️ HURRY!' : '⏰ TIME LIMIT'}
        </Text>
        <Text style={[
          styles.timeText, 
          secondsLeft <= 5 ? styles.urgentText : null
        ]}>
          {secondsLeft}s left
        </Text>
      </View>
      <View style={styles.track}>
        <Animated.View 
          style={[
            styles.fill, 
            { 
              width: barWidth,
              backgroundColor: barColor 
            }
          ]} 
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  labelText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    color: '#8A8A9E',
    letterSpacing: 1,
  },
  timeText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 12,
    color: '#FFFFFF',
  },
  urgentText: {
    color: '#FF5B5B',
  },
  track: {
    height: 8,
    width: '100%',
    backgroundColor: '#1E1E2A',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});
