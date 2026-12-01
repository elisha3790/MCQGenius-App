// Gamified Test Results Screen
import React from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Card, Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';
import { useApp } from '../context/AppContext';
import ScoreCircle from '../components/ScoreCircle';
import GradientHeader from '../components/GradientHeader';

/**
 * ResultScreen - Renders accuracy statistics, breakdowns, and review cues.
 */
export default function ResultScreen({ route, navigation }) {
  const { 
    score, 
    questions = [], 
    answers = [], 
    pdfName = 'Document.pdf', 
    difficulty = 'Medium',
    correctCount,
    wrongCount,
    skippedCount,
    isReviewOnly = false // flags coming directly from History list
  } = route.params || {};

  const { triggerHaptic } = useApp();

  // Derive counts if not passed explicitly (e.g., loaded directly from History)
  const totalCount = questions.length;
  const finalCorrect = correctCount !== undefined ? correctCount : answers.filter((ans, idx) => ans === questions[idx]?.correct).length;
  const finalSkipped = skippedCount !== undefined ? skippedCount : answers.filter(ans => ans === null).length;
  const finalWrong = wrongCount !== undefined ? wrongCount : (totalCount - finalCorrect - finalSkipped);
  const finalScore = score !== undefined ? score : Math.round((finalCorrect / totalCount) * 100);

  // Group performance metrics by Topic
  const topicBreakdown = {};
  questions.forEach((q, idx) => {
    const topic = q.topic || 'General';
    if (!topicBreakdown[topic]) {
      topicBreakdown[topic] = { correct: 0, total: 0 };
    }
    topicBreakdown[topic].total += 1;
    if (answers[idx] === q.correct) {
      topicBreakdown[topic].correct += 1;
    }
  });

  const handleReviewAnswers = () => {
    triggerHaptic('selection');
    navigation.navigate('Review', { questions, answers });
  };

  const handleRetakeQuiz = () => {
    triggerHaptic('heavy');
    // Reload TestScreen with the exact same parameters, resetting state
    navigation.replace('Test', {
      questions,
      pdfName,
      difficulty,
      timer: route.params?.timer || null, // pass timer if existed
    });
  };

  const handleReturnHome = () => {
    triggerHaptic('selection');
    navigation.replace('Main');
  };

  return (
    <View style={styles.container}>
      <GradientHeader 
        title="Test Results" 
        subtitle={pdfName} 
        showBackButton={true}
        onBackPress={handleReturnHome}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Animated Score progress ring */}
        <ScoreCircle score={finalScore} />

        {/* Detailed Stats Row */}
        <Animatable.View animation="fadeInUp" delay={200} duration={600} style={styles.statsRow}>
          {/* Correct card */}
          <Card style={styles.statsCard}>
            <Card.Content style={styles.statsCardContent}>
              <View style={[styles.statsIconCircle, { backgroundColor: 'rgba(0, 217, 165, 0.1)' }]}>
                <Ionicons name="checkmark" size={20} color="#00D9A5" />
              </View>
              <Text style={styles.statsCount}>{finalCorrect}</Text>
              <Text style={styles.statsLabel}>Correct</Text>
            </Card.Content>
          </Card>

          {/* Wrong card */}
          <Card style={styles.statsCard}>
            <Card.Content style={styles.statsCardContent}>
              <View style={[styles.statsIconCircle, { backgroundColor: 'rgba(255, 91, 91, 0.1)' }]}>
                <Ionicons name="close" size={20} color="#FF5B5B" />
              </View>
              <Text style={styles.statsCount}>{finalWrong}</Text>
              <Text style={styles.statsLabel}>Wrong</Text>
            </Card.Content>
          </Card>

          {/* Skipped card */}
          <Card style={styles.statsCard}>
            <Card.Content style={styles.statsCardContent}>
              <View style={[styles.statsIconCircle, { backgroundColor: 'rgba(138, 138, 158, 0.1)' }]}>
                <Ionicons name="arrow-forward" size={18} color="#8A8A9E" />
              </View>
              <Text style={styles.statsCount}>{finalSkipped}</Text>
              <Text style={styles.statsLabel}>Skipped</Text>
            </Card.Content>
          </Card>
        </Animatable.View>

        {/* Topic breakdown bar chart section */}
        <Animatable.View animation="fadeInUp" delay={300} duration={600} style={styles.breakdownSection}>
          <Text style={styles.breakdownTitle}>Topic breakdown</Text>
          <Card style={styles.breakdownCard}>
            <Card.Content style={styles.breakdownContent}>
              {Object.keys(topicBreakdown).map((topic, index) => {
                const stats = topicBreakdown[topic];
                const percentage = Math.round((stats.correct / stats.total) * 100);
                return (
                  <View key={topic} style={[styles.topicItem, index > 0 ? styles.topicBorder : null]}>
                    <View style={styles.topicHeader}>
                      <Text style={styles.topicName}>{topic}</Text>
                      <Text style={styles.topicRatio}>
                        {stats.correct}/{stats.total} correct ({percentage}%)
                      </Text>
                    </View>
                    {/* Visual Bar Chart Progress */}
                    <View style={styles.track}>
                      <View 
                        style={[
                          styles.bar, 
                          { 
                            width: `${percentage}%`,
                            backgroundColor: percentage >= 75 ? '#00D9A5' : percentage >= 50 ? '#FFB300' : '#FF5B5B'
                          }
                        ]} 
                      />
                    </View>
                  </View>
                );
              })}
            </Card.Content>
          </Card>
        </Animatable.View>

        {/* Action Triggers */}
        <Animatable.View animation="fadeInUp" delay={400} duration={600} style={styles.actionSection}>
          {/* Review Answers Button */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={handleReviewAnswers}
            style={styles.primaryBtnWrapper}
          >
            <LinearGradient
              colors={['#6C63FF', '#9C47FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.primaryBtn}
            >
              <Ionicons name="eye" size={20} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.primaryBtnText}>Review Answers</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Retake Button - Hide if isReviewOnly from history */}
          {!isReviewOnly ? (
            <Button
              mode="outlined"
              onPress={handleRetakeQuiz}
              textColor="#6C63FF"
              style={styles.secondaryBtn}
              labelStyle={styles.secondaryBtnLabel}
            >
              <Ionicons name="refresh" size={16} color="#6C63FF" style={{ marginRight: 6 }} />
              Retake Quiz
            </Button>
          ) : null}

          {/* Return Home Button */}
          <Button
            mode="text"
            onPress={handleReturnHome}
            textColor="#8A8A9E"
            style={styles.homeBtn}
            labelStyle={styles.homeBtnLabel}
          >
            Go Back Dashboard
          </Button>
        </Animatable.View>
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
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  statsCard: {
    flex: 1,
    backgroundColor: '#13131A',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#262633',
    marginHorizontal: 4,
    elevation: 2,
  },
  statsCardContent: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  statsIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statsCount: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: '#FFFFFF',
  },
  statsLabel: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 11,
    color: '#8A8A9E',
    marginTop: 2,
  },
  breakdownSection: {
    marginBottom: 28,
  },
  breakdownTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 14,
  },
  breakdownCard: {
    backgroundColor: '#13131A',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#262633',
  },
  breakdownContent: {
    paddingVertical: 8,
  },
  topicItem: {
    paddingVertical: 14,
  },
  topicBorder: {
    borderTopWidth: 1,
    borderTopColor: '#262633',
  },
  topicHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  topicName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
    color: '#FFFFFF',
    flex: 1,
    marginRight: 8,
  },
  topicRatio: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 11,
    color: '#8A8A9E',
  },
  track: {
    height: 6,
    width: '100%',
    backgroundColor: '#0A0A0F',
    borderRadius: 3,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 3,
  },
  actionSection: {
    width: '100%',
    alignItems: 'center',
  },
  primaryBtnWrapper: {
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    marginBottom: 12,
  },
  primaryBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
  },
  primaryBtnText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
  },
  secondaryBtn: {
    width: '100%',
    borderRadius: 18,
    borderColor: '#6C63FF',
    borderWidth: 1.5,
    paddingVertical: 6,
    marginBottom: 12,
  },
  secondaryBtnLabel: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
  },
  homeBtn: {
    marginTop: 8,
  },
  homeBtnLabel: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
  },
});
