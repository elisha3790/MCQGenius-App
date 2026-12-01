// Tactile Option Selector Button with Haptic Feedback
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useApp } from '../context/AppContext';

/**
 * OptionButton - A tactile option button for MCQ answer selections.
 * 
 * @param {string} letter - Option letter ('A', 'B', 'C', 'D').
 * @param {string} text - Option descriptive text.
 * @param {boolean} isSelected - Whether the option is currently chosen.
 * @param {boolean} isCorrect - Highlight green if option was correct (ReviewScreen).
 * @param {boolean} isWrong - Highlight red if option was incorrect (ReviewScreen).
 * @param {boolean} disabled - Disable press interactions.
 * @param {function} onPress - Action on press.
 */
export default function OptionButton({
  letter,
  text,
  isSelected,
  isCorrect,
  isWrong,
  disabled = false,
  onPress,
}) {
  const { triggerHaptic } = useApp();

  const handlePress = () => {
    if (disabled) return;
    triggerHaptic('selection');
    if (onPress) onPress();
  };

  // Determine styling class based on state
  let containerStyle = styles.unselectedContainer;
  let letterContainerStyle = styles.unselectedLetterContainer;
  let letterTextStyle = styles.unselectedLetterText;
  let textStyle = styles.unselectedText;

  if (isSelected) {
    containerStyle = styles.selectedContainer;
    letterContainerStyle = styles.selectedLetterContainer;
    letterTextStyle = styles.selectedLetterText;
    textStyle = styles.selectedText;
  }

  if (isCorrect) {
    containerStyle = styles.correctContainer;
    letterContainerStyle = styles.correctLetterContainer;
    letterTextStyle = styles.correctLetterText;
    textStyle = styles.correctText;
  } else if (isWrong) {
    containerStyle = styles.wrongContainer;
    letterContainerStyle = styles.wrongLetterContainer;
    letterTextStyle = styles.wrongLetterText;
    textStyle = styles.wrongText;
  }

  return (
    <TouchableOpacity
      activeOpacity={disabled ? 1.0 : 0.8}
      disabled={disabled}
      onPress={handlePress}
      style={[styles.container, containerStyle]}
    >
      <View style={[styles.letterContainer, letterContainerStyle]}>
        <Text style={[styles.letterText, letterTextStyle]}>{letter}</Text>
      </View>
      <Text style={[styles.optionText, textStyle]}>{text}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginVertical: 6,
    borderWidth: 1.5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  letterContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  letterText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
  },
  optionText: {
    flex: 1,
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
    lineHeight: 20,
  },
  
  // Unselected Style
  unselectedContainer: {
    backgroundColor: '#13131A',
    borderColor: '#262633',
  },
  unselectedLetterContainer: {
    backgroundColor: '#262633',
  },
  unselectedLetterText: {
    color: '#8A8A9E',
  },
  unselectedText: {
    color: '#FFFFFF',
  },

  // Selected Style
  selectedContainer: {
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
    borderColor: '#6C63FF',
  },
  selectedLetterContainer: {
    backgroundColor: '#6C63FF',
  },
  selectedLetterText: {
    color: '#FFFFFF',
  },
  selectedText: {
    color: '#FFFFFF',
    fontFamily: 'Poppins_600SemiBold',
  },

  // Correct Style
  correctContainer: {
    backgroundColor: 'rgba(0, 217, 165, 0.08)',
    borderColor: '#00D9A5',
  },
  correctLetterContainer: {
    backgroundColor: '#00D9A5',
  },
  correctLetterText: {
    color: '#0A0A0F',
  },
  correctText: {
    color: '#00D9A5',
    fontFamily: 'Poppins_600SemiBold',
  },

  // Wrong Style
  wrongContainer: {
    backgroundColor: 'rgba(255, 91, 91, 0.08)',
    borderColor: '#FF5B5B',
  },
  wrongLetterContainer: {
    backgroundColor: '#FF5B5B',
  },
  wrongLetterText: {
    color: '#FFFFFF',
  },
  wrongText: {
    color: '#FF5B5B',
    fontFamily: 'Poppins_600SemiBold',
  },
});
