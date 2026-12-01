// Gamified Home Dashboard Screen
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { Text, Card, Button, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';
import { useApp } from '../context/AppContext';
import { getUserTests } from '../services/firebaseService';
import GradientHeader from '../components/GradientHeader';

/**
 * HomeScreen - The user's landing study hub.
 * Visualizes user achievements, streaks, and previous quiz cards.
 */
export default function HomeScreen({ navigation }) {
  const { user, profile, cachedTests, triggerHaptic, refreshProfile } = useApp();
  const [recentTests, setRecentTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load history from Firebase or fall back to local AsyncStorage cache
  const loadRecentTests = async () => {
    if (!user) return;
    try {
      setLoading(true);
      setError(null);
      
      // Fetch user profile stats
      await refreshProfile();

      // Fetch past tests
      const tests = await getUserTests(user.uid);
      setRecentTests(tests.slice(0, 3)); // show top 3 recent tests
    } catch (err) {
      console.warn('Network failed, falling back to local AsyncStorage cache:', err);
      // Fallback: Use offline cache
      setRecentTests(cachedTests.slice(0, 3));
      setError('Offline mode: showing local cached tests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecentTests();
  }, [user, cachedTests]);

  const handleStartNewTest = () => {
    triggerHaptic('heavy');
    // Navigate to the Upload Tab
    navigation.navigate('UploadTab');
  };

  const handleSelectRecentTest = (test) => {
    triggerHaptic('selection');
    // Navigate straight to the Result screen, feeding it the completed test object
    navigation.navigate('Result', { 
      score: test.score,
      questions: test.questions,
      answers: test.answers || [],
      pdfName: test.pdfName || 'Document.pdf',
      difficulty: test.difficulty || 'Medium',
      isReviewOnly: true // hides retake or flags it appropriately
    });
  };

  return (
    <View style={styles.container}>
      <GradientHeader 
        title="MCQGenius" 
        subtitle="AI MCQ Generator & Study Hub" 
      />

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Offline Warning Banner */}
        {error ? (
          <View style={styles.errorBanner}>
            <Ionicons name="cloud-offline" size={16} color="#FFB300" />
            <Text style={styles.errorBannerText}>{error}</Text>
          </View>
        ) : null}

        {/* Stats Grid Dashboard */}
        <Animatable.View animation="fadeInUp" duration={800} style={styles.statsContainer}>
          {/* Streak Stat */}
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <LinearGradient
                colors={['#FFB300', '#FF6D00']}
                style={styles.iconCircle}
              >
                <Ionicons name="flame" size={24} color="#FFF" />
              </LinearGradient>
              <Text style={styles.statValue}>{profile.streak || 0}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </Card.Content>
          </Card>

          {/* Average Accuracy Stat */}
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <LinearGradient
                colors={['#00D9A5', '#009688']}
                style={styles.iconCircle}
              >
                <Ionicons name="trophy" size={22} color="#FFF" />
              </LinearGradient>
              <Text style={styles.statValue}>{profile.avgScore || 0}%</Text>
              <Text style={styles.statLabel}>Avg Score</Text>
            </Card.Content>
          </Card>

          {/* Total Tests Stat */}
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <LinearGradient
                colors={['#6C63FF', '#4E43E5']}
                style={styles.iconCircle}
              >
                <Ionicons name="checkbox" size={22} color="#FFF" />
              </LinearGradient>
              <Text style={styles.statValue}>{profile.totalTests || 0}</Text>
              <Text style={styles.statLabel}>Total Tests</Text>
            </Card.Content>
          </Card>
        </Animatable.View>

        {/* Start New Test Accent CTA Button */}
        <Animatable.View animation="fadeInUp" delay={200} duration={800}>
          <TouchableOpacity 
            activeOpacity={0.9} 
            onPress={handleStartNewTest}
            style={styles.ctaButtonWrapper}
          >
            <LinearGradient
              colors={['#6C63FF', '#9C47FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaButton}
            >
              <View style={styles.ctaLeft}>
                <Ionicons name="document-text" size={32} color="#FFF" style={styles.ctaIcon} />
                <View>
                  <Text style={styles.ctaTitle}>Start New Test</Text>
                  <Text style={styles.ctaSubtitle}>Generate from PDF in seconds</Text>
                </View>
              </View>
              <Ionicons name="arrow-forward-circle" size={32} color="#FFF" />
            </LinearGradient>
          </TouchableOpacity>
        </Animatable.View>

        {/* Recent Tests Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Test Logs</Text>
          <TouchableOpacity onPress={() => navigation.navigate('HistoryTab')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>

        {/* List of Recent Tests */}
        {loading ? (
          <ActivityIndicator size="small" color="#6C63FF" style={{ marginTop: 24 }} />
        ) : recentTests.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <Ionicons name="document-text-outline" size={48} color="#8A8A9E" style={{ opacity: 0.5 }} />
              <Text style={styles.emptyTitle}>No Tests Generated Yet</Text>
              <Text style={styles.emptySub}>Upload a PDF and configure your first generated quiz above!</Text>
            </Card.Content>
          </Card>
        ) : (
          <Animatable.View animation="fadeInUp" delay={400} duration={800}>
            {recentTests.map((item) => (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.8}
                onPress={() => handleSelectRecentTest(item)}
                style={styles.testItemWrapper}
              >
                <Card style={styles.testCard}>
                  <Card.Content style={styles.testCardContent}>
                    <View style={styles.testLeft}>
                      <View style={styles.pdfIconCircle}>
                        <Ionicons name="document" size={24} color="#6C63FF" />
                      </View>
                      <View style={styles.testInfo}>
                        <Text style={styles.testPdfName} numberOfLines={1}>
                          {item.pdfName}
                        </Text>
                        <View style={styles.testBadges}>
                          <Text style={styles.difficultyBadge}>{item.difficulty}</Text>
                          <Text style={styles.dateText}>
                            {new Date(item.createdAt).toLocaleDateString()}
                          </Text>
                        </View>
                      </View>
                    </View>
                    
                    <View style={styles.testScoreContainer}>
                      <Text style={[
                        styles.testScoreText, 
                        { color: item.score >= 75 ? '#00D9A5' : item.score >= 50 ? '#FFB300' : '#FF5B5B' }
                      ]}>
                        {item.score}%
                      </Text>
                      <Text style={styles.testScoreLabel}>Score</Text>
                    </View>
                  </Card.Content>
                </Card>
              </TouchableOpacity>
            ))}
          </Animatable.View>
        )}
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
    paddingTop: 16,
    paddingBottom: 30,
  },
  errorBanner: {
    backgroundColor: 'rgba(255, 179, 0, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.25)',
    marginBottom: 16,
  },
  errorBannerText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 12,
    color: '#FFB300',
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#13131A',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#262633',
    marginHorizontal: 4,
    elevation: 2,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: '#FFFFFF',
    marginTop: 4,
  },
  statLabel: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 10,
    color: '#8A8A9E',
    marginTop: 2,
  },
  ctaButtonWrapper: {
    marginBottom: 28,
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
    paddingHorizontal: 22,
  },
  ctaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ctaIcon: {
    marginRight: 16,
  },
  ctaTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: '#FFFFFF',
  },
  ctaSubtitle: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
  },
  seeAllText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 12,
    color: '#6C63FF',
  },
  emptyCard: {
    backgroundColor: '#13131A',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#262633',
    paddingVertical: 30,
  },
  emptyContent: {
    alignItems: 'center',
    textAlign: 'center',
  },
  emptyTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
    color: '#FFFFFF',
    marginTop: 14,
  },
  emptySub: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#8A8A9E',
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 24,
    lineHeight: 18,
  },
  testItemWrapper: {
    marginBottom: 12,
  },
  testCard: {
    backgroundColor: '#13131A',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#262633',
  },
  testCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  testLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  pdfIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  testInfo: {
    flex: 1,
  },
  testPdfName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: '#FFFFFF',
  },
  testBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  difficultyBadge: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 10,
    color: '#6C63FF',
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
    textTransform: 'uppercase',
  },
  dateText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#8A8A9E',
  },
  testScoreContainer: {
    alignItems: 'center',
    width: 50,
  },
  testScoreText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
  },
  testScoreLabel: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 9,
    color: '#8A8A9E',
  },
});
