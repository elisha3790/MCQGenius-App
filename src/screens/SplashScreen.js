// Animated App SplashScreen
import React, { useEffect } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import * as Animatable from 'react-native-animatable';
import { useApp } from '../context/AppContext';

/**
 * SplashScreen - Welcomes user with high-fidelity micro-animations.
 * Automatically loads the tab dashboard after animations settle.
 */
export default function SplashScreen({ navigation }) {
  const { triggerHaptic } = useApp();

  useEffect(() => {
    // Soft success haptic entry
    triggerHaptic('success');

    // Auto navigate after 2.8 seconds
    const timer = setTimeout(() => {
      if (navigation && typeof navigation.replace === 'function') {
        navigation.replace('Main');
      }
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      {/* Animated Logo Icon */}
      <Animatable.View 
        animation="bounceIn" 
        duration={1600} 
        style={styles.logoContainer}
      >
        <Image
          source={require('../../assets/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animatable.View>

      {/* Animated Title Text */}
      <Animatable.Text 
        animation="fadeInUp" 
        delay={600} 
        duration={1000} 
        style={styles.title}
      >
        MCQGenius
      </Animatable.Text>

      {/* Animated Subtitle */}
      <Animatable.Text 
        animation="fadeInUp" 
        delay={1000} 
        duration={1000} 
        style={styles.subtitle}
      >
        AI-Powered Learning from Your PDFs
      </Animatable.Text>

      {/* Tiny subtle loading indicator */}
      <Animatable.View
        animation="fadeIn"
        delay={1600}
        duration={1000}
        style={styles.loader}
      >
        <ActivityIndicator size="small" color="#6C63FF" />
      </Animatable.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F', // specs: #0A0A0F
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: '#13131A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#262633',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
    marginBottom: 24,
  },
  logo: {
    width: 80,
    height: 80,
  },
  title: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 32,
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },
  subtitle: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
    color: '#8A8A9E',
    marginTop: 8,
    textAlign: 'center',
    opacity: 0.8,
  },
  loader: {
    position: 'absolute',
    bottom: 50,
  }
});
