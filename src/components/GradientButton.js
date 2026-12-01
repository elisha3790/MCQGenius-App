// GradientButton.js — Reusable gradient button with loading spinner
import React from 'react';
import { TouchableOpacity, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * GradientButton
 * Props:
 *   label     – button text
 *   onPress   – press handler
 *   loading   – show ActivityIndicator instead of label
 *   colors    – gradient colors array (default: accent to pink)
 *   style     – extra container style overrides
 *   disabled  – disables the button
 */
export default function GradientButton({
  label,
  onPress,
  loading = false,
  colors = ['#6C63FF', '#FF6584'],
  style,
  disabled = false,
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.touchable, style]}
    >
      <LinearGradient
        colors={disabled ? ['#3A3A4A', '#3A3A4A'] : colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradient}
      >
        {loading ? (
          // Show spinner inside button while async action is pending
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.label}>{label}</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    borderRadius: 14,
    overflow: 'hidden',
    marginVertical: 6,
  },
  gradient: {
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
  },
  label: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 15,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});
