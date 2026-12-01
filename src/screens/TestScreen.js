// Interactive MCQ Quiz Player Screen
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, BackHandler, Alert } from 'react-native';
import { Text, ProgressBar, Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { useApp } from '../context/AppContext';
import { saveTestResult } from '../services/firebaseService';
import MCQCard from '../components/MCQCard';
import OptionButton from '../components/OptionButton';
import TimerBar from '../components/TimerBar';

/**
 * TestScreen - Manages active test play session.
 * Displays one question at a time. Supports countdowns.
 * Blocks all back navigation routes.
 */
export default function TestScreen({ route, navigation }) {
  const { questions = [], pdfName = 'Document.pdf', timer, difficulty } = route.params || {};
  const { user, saveToOfflineCache, triggerHaptic } = useApp();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [userAnswers, setUserAnswers] = useState([]); // array mapping index to answer A,B,C,D (or null for skipped)
  const [savingResult, setSavingResult] = useState(false);

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIdx];

  // Disable back button during active test
  useEffect(() => {
    const backAction = () => {
      Alert.alert(
        'Abandon Quiz?',
        'You are in the middle of a test. Going back will discard your progress. Are you sure you want to quit?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Quit', 
            style: 'destructive',
            onPress: () => {
              triggerHaptic('heavy');
              navigation.replace('Main');
            }
          }
        ]
      );
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, []);

  const handleOptionSelect = (option) => {
    setSelectedOption(option);
  };

  const handleNextQuestion = () => {
    // Record current answer
    const updatedAnswers = [...userAnswers];
    updatedAnswers[currentIdx] = selectedOption; // can be null if skipped/timed out
    setUserAnswers(updatedAnswers);

    if (currentIdx + 1 < totalQuestions) {
      // Move to next question
      triggerHaptic('selection');
      setCurrentIdx(currentIdx + 1);
      setSelectedOption(null);
    } else {
      // Completed last question, submit quiz results
      handleSubmitTest(updatedAnswers);
    }
  };

  const handleTimeout = () => {
    triggerHaptic('error');
    // Auto-record null (skipped) for this question and advance
    const updatedAnswers = [...userAnswers];
    updatedAnswers[currentIdx] = null;
    setUserAnswers(updatedAnswers);

    if (currentIdx + 1 < totalQuestions) {
      setCurrentIdx(currentIdx + 1);
      setSelectedOption(null);
    } else {
      handleSubmitTest(updatedAnswers);
    }
  };

  const handleSubmitTest = async (finalAnswers) => {
    try {
      setSavingResult(true);
      triggerHaptic('heavy');

      // 1. Calculate accuracy statistics
      let correctCount = 0;
      let skippedCount = 0;
      let wrongCount = 0;

      finalAnswers.forEach((ans, idx) => {
        if (ans === null) {
          skippedCount++;
        } else if (ans === questions[idx].correct) {
          correctCount++;
        } else {
          wrongCount++;
        }
      });

      const scorePercentage = Math.round((correctCount / totalQuestions) * 100);

      // 2. Package test result
      const testResult = {
        pdfName,
        difficulty,
        score: scorePercentage,
        questions,
        answers: finalAnswers,
        correctCount,
        wrongCount,
        skippedCount,
        totalCount: totalQuestions,
      };

      console.log('Saving test result in backend...');
      
      // 3. Save to Firestore (only if user is connected)
      let testId = `local_${Date.now()}`;
      if (user) {
        const saved = await saveTestResult(user.uid, testResult);
        testId = saved.testId;
      }

      // 4. Cache test results locally in AsyncStorage (holds last 3 tests)
      const cachedTestObject = {
        id: testId,
        createdAt: new Date().toISOString(),
        ...testResult
      };
      await saveToOfflineCache(cachedTestObject);

      triggerHaptic('success');
      setSavingResult(false);

      // 5. Navigate to Results Dashboard
      navigation.replace('Result', {
        score: scorePercentage,
        questions,
        answers: finalAnswers,
        pdfName,
        difficulty,
        correctCount,
        wrongCount,
        skippedCount,
      });

    } catch (error) {
      console.error('Failed to save test results:', error);
      // Fallback: Continue to results screen even if saving to Cloud fails
      setSavingResult(false);
      navigation.replace('Result', {
        score: Math.round((finalAnswers.filter((ans, idx) => ans === questions[idx].correct).length / totalQuestions) * 100),
        questions,
        answers: finalAnswers,
        pdfName,
        difficulty,
        correctCount: finalAnswers.filter((ans, idx) => ans === questions[idx].correct).length,
        wrongCount: finalAnswers.filter((ans, idx) => ans !== null && ans !== questions[idx].correct).length,
        skippedCount: finalAnswers.filter(ans => ans === null).length,
      });
    }
  };

  // Safe checks in case of empty states
  if (questions.length === 0 || !currentQuestion) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color="#FF5B5B" />
        <Text style={styles.errorTitle}>Quiz Data Missing</Text>
        <Button mode="contained" onPress={() => navigation.replace('Main')} style={styles.errorBtn}>
          Return Home
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Visual Header bar containing progress */}
      <View style={styles.header}>
        <Text style={styles.progressText}>
          Question {currentIdx + 1} of {totalQuestions}
        </Text>
        <ProgressBar
          progress={(currentIdx + 1) / totalQuestions}
          color="#6C63FF"
          style={styles.progressBar}
        />
      </View>

      {/* Main scrolling quiz area */}
      <Animatable.View 
        key={currentIdx} // forces mount animation on question change
        animation="fadeInRight" 
        duration={400} 
        style={styles.quizArea}
      >
        <MCQCard question={currentQuestion}>
          {['A', 'B', 'C', 'D'].map((letter) => (
            <OptionButton
              key={letter}
              letter={letter}
              text={currentQuestion.options[letter]}
              isSelected={selectedOption === letter}
              disabled={savingResult}
              onPress={() => handleOptionSelect(letter)}
            />
          ))}
        </MCQCard>

        {/* Optional Timer Countdown Bar */}
        {timer && !savingResult ? (
          <TimerBar
            duration={timer}
            onTimeout={handleTimeout}
            active={!savingResult}
          />
        ) : null}
      </Animatable.View>

      {/* Footer Navigation Trigger */}
      <View style={styles.footer}>
        <Button
          mode="contained"
          onPress={handleNextQuestion}
          disabled={savingResult}
          loading={savingResult}
          buttonColor="#6C63FF"
          contentStyle={styles.nextBtnContent}
          style={styles.nextBtn}
          labelStyle={styles.nextBtnLabel}
        >
          {currentIdx + 1 === totalQuestions ? 'Finish Quiz' : 'Next Question'}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
    paddingTop: 50,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  progressText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: '#8A8A9E',
    marginBottom: 6,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#262633',
  },
  quizArea: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    paddingTop: 10,
  },
  nextBtn: {
    borderRadius: 16,
    elevation: 3,
  },
  nextBtnContent: {
    height: 54,
  },
  nextBtnLabel: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#0A0A0F',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  errorTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 20,
  },
  errorBtn: {
    borderRadius: 14,
  },
});
