// Premium Animated Score Circle Visual
import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, Easing } from 'react-native';
import { Text } from 'react-native-paper';

/**
 * ScoreCircle - A visually stunning, premium animated score ring.
 * Adapts color according to performance:
 * - High score (>= 75%): Success Green (#00D9A5)
 * - Mid score (50% - 74%): Warning Orange (#FFB300)
 * - Low score (< 50%): Error Red (#FF5B5B)
 * 
 * @param {number} score - Percentage score (0 - 100).
 */
export default function ScoreCircle({ score = 0 }) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Pop-in scale animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 40,
      friction: 6,
      useNativeDriver: true,
    }).start();

    // Subtle background pulsing animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1500,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [score]);

  // Determine accent color based on performance
  let color = '#FF5B5B'; // Red
  let badgeText = 'Needs Practice';
  
  if (score >= 75) {
    color = '#00D9A5'; // Green
    badgeText = 'Genius Master!';
  } else if (score >= 50) {
    color = '#FFB300'; // Orange
    badgeText = 'Good Effort!';
  }

  return (
    <View style={styles.container}>
      {/* Ambient Pulsing Glow behind the circle */}
      <Animated.View 
        style={[
          styles.glowRing, 
          { 
            borderColor: color, 
            opacity: 0.15,
            transform: [{ scale: Animated.multiply(scaleAnim, pulseAnim) }] 
          }
        ]} 
      />

      {/* Main Animated Circle */}
      <Animated.View 
        style={[
          styles.outerRing, 
          { 
            borderColor: color,
            shadowColor: color,
            transform: [{ scale: scaleAnim }] 
          }
        ]}
      >
        <View style={styles.innerRing}>
          <Text style={[styles.scoreText, { color }]}>{score}%</Text>
          <Text style={styles.label}>ACCURACY</Text>
        </View>
      </Animated.View>

      <Text style={[styles.badge, { backgroundColor: `${color}1A`, color, borderColor: `${color}40` }]}>
        {badgeText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 24,
    position: 'relative',
  },
  glowRing: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 8,
  },
  outerRing: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 6,
    backgroundColor: '#13131A',
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  innerRing: {
    width: 134,
    height: 134,
    borderRadius: 67,
    backgroundColor: '#0A0A0F',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#262633',
  },
  scoreText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 38,
    lineHeight: 46,
  },
  label: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 10,
    color: '#8A8A9E',
    letterSpacing: 2,
    marginTop: 2,
  },
  badge: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 12,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 20,
    overflow: 'hidden',
  },
});
