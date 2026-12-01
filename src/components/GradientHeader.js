// Premium Linear Gradient Header Component
import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * GradientHeader - A highly polished, beautiful gradient header.
 * Uses expo-linear-gradient and safe area calculations.
 * 
 * @param {string} title - Header title text.
 * @param {string} subtitle - Subtitle text (optional).
 * @param {boolean} showBackButton - Renders an Ionicons back arrow if true.
 * @param {function} onBackPress - Custom action on back press (defaults to navigation.goBack).
 * @param {React.ReactNode} rightElement - Elements to render on the far right (optional).
 */
export default function GradientHeader({ 
  title, 
  subtitle, 
  showBackButton = false, 
  onBackPress, 
  rightElement 
}) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={['#6C63FF', '#4E43E5']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, { paddingTop: insets.top + 12 }]}
    >
      <View style={styles.content}>
        {showBackButton && (
          <TouchableOpacity 
            activeOpacity={0.7}
            style={styles.backButton} 
            onPress={onBackPress || (() => navigation.goBack())}
          >
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}
        
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
          ) : null}
        </View>

        {rightElement ? (
          <View style={styles.rightContent}>{rightElement}</View>
        ) : <View style={styles.rightPlaceholder} />}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 20,
    color: '#FFFFFF',
    lineHeight: 26,
  },
  subtitle: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.75)',
    marginTop: 2,
  },
  rightContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightPlaceholder: {
    width: 40,
  }
});
