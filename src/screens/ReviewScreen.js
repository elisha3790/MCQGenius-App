// Post-Test Analysis & Review Screen
import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Text, Card } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import GradientHeader from '../components/GradientHeader';
import MCQCard from '../components/MCQCard';
import OptionButton from '../components/OptionButton';

/**
 * ReviewScreen - Detailed question analysis.
 * Color-codes option states and details the AI explanations.
 */
export default function ReviewScreen({ route, navigation }) {
  const { questions = [], answers = [] } = route.params || {};

  return (
    <View style={styles.container}>
      <GradientHeader 
        title="Review Answers" 
        subtitle="Deep dive into your responses" 
        showBackButton={true} 
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {questions.map((q, idx) => {
          const userAnswer = answers[idx]; // 'A', 'B', 'C', 'D' or null
          const correctAnswer = q.correct;  // 'A', 'B', 'C', 'D'
          const isUserCorrect = userAnswer === correctAnswer;

          return (
            <View key={q.id || idx} style={styles.questionItem}>
              {/* Renders the bookmarkable MCQ card wrapper */}
              <MCQCard question={q}>
                {['A', 'B', 'C', 'D'].map((letter) => {
                  const isCurrentCorrect = letter === correctAnswer;
                  const isCurrentSelected = letter === userAnswer;
                  
                  // Color coding conditions
                  let optionCorrect = false;
                  let optionWrong = false;

                  if (isCurrentCorrect) {
                    optionCorrect = true; // correct option is always green
                  } else if (isCurrentSelected && !isUserCorrect) {
                    optionWrong = true; // if user selected this and was wrong, highlight red
                  }

                  return (
                    <OptionButton
                      key={letter}
                      letter={letter}
                      text={q.options[letter]}
                      isSelected={isCurrentSelected}
                      isCorrect={optionCorrect}
                      isWrong={optionWrong}
                      disabled={true} // disable click interactions during reviews
                    />
                  );
                })}
              </MCQCard>

              {/* Status Header detailing user selection */}
              <View style={styles.statusRow}>
                {userAnswer === null ? (
                  <View style={[styles.statusBadge, styles.skippedBadge]}>
                    <Ionicons name="arrow-forward" size={14} color="#8A8A9E" />
                    <Text style={styles.skippedText}>Question Skipped</Text>
                  </View>
                ) : isUserCorrect ? (
                  <View style={[styles.statusBadge, styles.correctBadge]}>
                    <Ionicons name="checkmark-circle" size={14} color="#00D9A5" />
                    <Text style={styles.correctText}>Correct Answer</Text>
                  </View>
                ) : (
                  <View style={[styles.statusBadge, styles.wrongBadge]}>
                    <Ionicons name="close-circle" size={14} color="#FF5B5B" />
                    <Text style={styles.wrongText}>Incorrect Answer (Selected: {userAnswer})</Text>
                  </View>
                )}
              </View>

              {/* Gemini AI Detailed Explanation Callout Card */}
              <Card style={styles.explanationCard}>
                <Card.Content style={styles.explanationContent}>
                  <View style={styles.explanationHeader}>
                    <Ionicons name="bulb" size={18} color="#6C63FF" />
                    <Text style={styles.explanationTitle}>AI Explanation</Text>
                  </View>
                  <Text style={styles.explanationText}>
                    {q.explanation || 'No explanation provided by AI.'}
                  </Text>
                </Card.Content>
              </Card>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  questionItem: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1E1E2A',
    paddingBottom: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  correctBadge: {
    backgroundColor: 'rgba(0, 217, 165, 0.1)',
  },
  correctText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    color: '#00D9A5',
    marginLeft: 6,
  },
  wrongBadge: {
    backgroundColor: 'rgba(255, 91, 91, 0.1)',
  },
  wrongText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    color: '#FF5B5B',
    marginLeft: 6,
  },
  skippedBadge: {
    backgroundColor: 'rgba(138, 138, 158, 0.1)',
  },
  skippedText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    color: '#8A8A9E',
    marginLeft: 6,
  },
  explanationCard: {
    backgroundColor: '#13131A',
    borderColor: '#262633',
    borderWidth: 1,
    borderLeftWidth: 4,
    borderLeftColor: '#6C63FF', // neon purple left highlight
    borderRadius: 14,
    elevation: 1,
  },
  explanationContent: {
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  explanationTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 12,
    color: '#6C63FF',
    marginLeft: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  explanationText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#8A8A9E',
    lineHeight: 18,
  },
});
