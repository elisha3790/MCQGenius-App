// PasswordStrengthBar.js — Animated live password strength indicator
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

/**
 * Evaluates password strength from 0–3.
 * 0 = empty, 1 = weak, 2 = medium, 3 = strong
 */
function getStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  return score; // 1–3
}

const STRENGTH_LABELS = ['', 'Weak', 'Medium', 'Strong'];
const STRENGTH_COLORS = ['#262633', '#FF5B5B', '#FFB300', '#00D9A5'];

/**
 * PasswordStrengthBar
 * Props:
 *   password – the current password string to evaluate
 */
export default function PasswordStrengthBar({ password }) {
  const strength = getStrength(password);

  // Animated widths for each of the 3 segments
  const anim1 = useRef(new Animated.Value(0)).current;
  const anim2 = useRef(new Animated.Value(0)).current;
  const anim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate each segment independently depending on strength level
    Animated.parallel([
      Animated.timing(anim1, {
        toValue: strength >= 1 ? 1 : 0,
        duration: 300,
        useNativeDriver: false,
      }),
      Animated.timing(anim2, {
        toValue: strength >= 2 ? 1 : 0,
        duration: 350,
        useNativeDriver: false,
      }),
      Animated.timing(anim3, {
        toValue: strength >= 3 ? 1 : 0,
        duration: 400,
        useNativeDriver: false,
      }),
    ]).start();
  }, [strength]);

  if (!password) return null; // Hide when no password is typed

  const color = STRENGTH_COLORS[strength];

  const makeStyle = (anim) => ({
    flex: 1,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 2,
    backgroundColor: anim.interpolate({
      inputRange: [0, 1],
      outputRange: ['#262633', color],
    }),
  });

  return (
    <View style={styles.wrapper}>
      {/* Three animated segments */}
      <View style={styles.barRow}>
        <Animated.View style={makeStyle(anim1)} />
        <Animated.View style={makeStyle(anim2)} />
        <Animated.View style={makeStyle(anim3)} />
      </View>

      {/* Strength label */}
      <Text style={[styles.label, { color }]}>{STRENGTH_LABELS[strength]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 10,
    marginTop: -6,
  },
  barRow: {
    flexDirection: 'row',
    height: 4,
    marginBottom: 4,
  },
  label: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    textAlign: 'right',
  },
});
