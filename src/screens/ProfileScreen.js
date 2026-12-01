// Premium Gamified Study Profile Screen
import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { Text, Card, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';
import { useApp } from '../context/AppContext';
import GradientHeader from '../components/GradientHeader';
import { signOutUser } from '../services/firebaseService';

/**
 * ProfileScreen - Visualizes academic statistics, bookmarks, and badges.
 */
export default function ProfileScreen({ navigation }) {
  const { profile, bookmarks, toggleBookmark, loading, triggerHaptic, clearUser } = useApp();

  // ─── Logout ────────────────────────────────────────────────────────────────
  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOutUser(profile.provider);
              clearUser();
              // AppNavigator will automatically switch to AuthNavigator
            } catch (err) {
              Alert.alert('Error', 'Could not sign out. Please try again.');
            }
          },
        },
      ]
    );
  };
  const [expandedBookmarkId, setExpandedBookmarkId] = useState(null);

  const toggleExpandBookmark = (id) => {
    triggerHaptic('selection');
    setExpandedBookmarkId(expandedBookmarkId === id ? null : id);
  };

  // Badge unlock calculation algorithms
  const BADGES = [
    {
      id: 'first_step',
      title: 'First Step',
      desc: 'Generated & completed 1 MCQ test.',
      icon: 'footsteps',
      color: ['#00D9A5', '#009688'],
      unlocked: profile.totalTests >= 1,
    },
    {
      id: 'perfect_100',
      title: 'Perfectionist',
      desc: 'Achieved a perfect 100% score.',
      icon: 'ribbon',
      color: ['#FFB300', '#FF6D00'],
      unlocked: profile.bestScore === 100,
    },
    {
      id: 'fire_streak',
      title: '3-Day Blaze',
      desc: 'Maintained a 3-day active streak.',
      icon: 'flame',
      color: ['#FF5B5B', '#FF2A2A'],
      unlocked: profile.streak >= 3,
    },
    {
      id: 'mcq_master',
      title: 'MCQ Scholar',
      desc: 'Generated 10 custom MCQ tests.',
      icon: 'school',
      color: ['#6C63FF', '#4E43E5'],
      unlocked: profile.totalTests >= 10,
    },
  ];

  return (
    <View style={styles.container}>
      <GradientHeader title="My Portfolio" subtitle="Track achievements & bookmarks" />

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6C63FF" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Glowing Header Profile Avatar */}
          <Animatable.View animation="fadeIn" duration={800} style={styles.avatarSection}>
            <LinearGradient
              colors={['#6C63FF', '#9C47FF']}
              style={styles.avatarRing}
            >
              <View style={styles.avatarBackground}>
                {profile.photoURL ? (
                  <Image
                    source={{ uri: profile.photoURL }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <Ionicons name="school-outline" size={42} color="#FFFFFF" />
                )}
              </View>
            </LinearGradient>
            
            <Text style={styles.username}>{profile.name || 'Genius Scholar'}</Text>
            {!!profile.email && (
              <Text style={styles.userEmail}>{profile.email}</Text>
            )}
            <View style={styles.streakBadge}>
              <Ionicons name="flame" size={14} color="#FFB300" />
              <Text style={styles.streakText}>{profile.streak || 0} Day Streak</Text>
            </View>
          </Animatable.View>

          {/* Stats Grid */}
          <Animatable.View animation="fadeInUp" delay={150} duration={600} style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{profile.bestScore || 0}%</Text>
              <Text style={styles.statLbl}>Personal Best</Text>
            </View>
            <View style={[styles.statBox, styles.statBoxBorder]}>
              <Text style={styles.statVal}>{profile.avgScore || 0}%</Text>
              <Text style={styles.statLbl}>Avg Accuracy</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{profile.totalTests || 0}</Text>
              <Text style={styles.statLbl}>Quizzes Run</Text>
            </View>
          </Animatable.View>

          {/* Academic Badges Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Achievement Badges</Text>
          </View>

          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.badgesRow}
          >
            {BADGES.map((badge, idx) => (
              <Animatable.View 
                key={badge.id}
                animation="zoomIn" 
                delay={200 + (idx * 100)} 
                duration={500}
                style={[
                  styles.badgeCard,
                  !badge.unlocked ? styles.lockedBadgeCard : null
                ]}
              >
                {badge.unlocked ? (
                  <LinearGradient colors={badge.color} style={styles.badgeIconCircle}>
                    <Ionicons name={badge.icon} size={22} color="#FFF" />
                  </LinearGradient>
                ) : (
                  <View style={styles.lockedIconCircle}>
                    <Ionicons name="lock-closed" size={18} color="#8A8A9E" />
                  </View>
                )}
                <Text style={[styles.badgeTitle, !badge.unlocked ? styles.lockedText : null]}>
                  {badge.title}
                </Text>
                <Text style={styles.badgeDesc}>{badge.desc}</Text>
              </Animatable.View>
            ))}
          </ScrollView>

          {/* Bookmarks Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Saved Bookmarks ({bookmarks.length})</Text>
          </View>

          {bookmarks.length === 0 ? (
            <Card style={styles.emptyBookmarksCard}>
              <Card.Content style={styles.emptyBookmarksContent}>
                <Ionicons name="bookmark-outline" size={36} color="#8A8A9E" style={{ opacity: 0.5 }} />
                <Text style={styles.emptyBookmarksTitle}>No Bookmarks Saved Yet</Text>
                <Text style={styles.emptyBookmarksSub}>
                  Long press any MCQ question card during test play or reviews to add bookmark shortcuts!
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <View style={styles.bookmarksContainer}>
              {bookmarks.map((question) => {
                const isExpanded = expandedBookmarkId === question.id;

                return (
                  <Card key={question.id} style={styles.bookmarkCard}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => toggleExpandBookmark(question.id)}
                    >
                      <Card.Content style={styles.bookmarkCardHeader}>
                        <View style={styles.bookmarkLeft}>
                          <Ionicons 
                            name={isExpanded ? "chevron-down" : "chevron-forward"} 
                            size={16} 
                            color="#6C63FF" 
                            style={{ marginRight: 10 }}
                          />
                          <Text style={styles.bookmarkQuestion} numberOfLines={isExpanded ? 0 : 1}>
                            {question.question}
                          </Text>
                        </View>
                        
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={(e) => {
                            e.stopPropagation();
                            toggleBookmark(question);
                          }}
                          style={styles.unbookmarkBtn}
                        >
                          <Ionicons name="bookmark" size={18} color="#6C63FF" />
                        </TouchableOpacity>
                      </Card.Content>
                    </TouchableOpacity>

                    {/* Collapsible Details Content */}
                    {isExpanded && (
                      <Card.Content style={styles.bookmarkDetail}>
                        <View style={styles.optionsBlock}>
                          {['A', 'B', 'C', 'D'].map((letter) => {
                            const isCorrect = letter === question.correct;
                            return (
                              <View 
                                key={letter} 
                                style={[
                                  styles.optionRow,
                                  isCorrect ? styles.correctOptionRow : null
                                ]}
                              >
                                <Text style={[
                                  styles.optionLetter,
                                  isCorrect ? styles.correctOptionLetter : null
                                ]}>
                                  {letter}.
                                </Text>
                                <Text style={[
                                  styles.optionText,
                                  isCorrect ? styles.correctOptionText : null
                                ]}>
                                  {question.options[letter]}
                                </Text>
                              </View>
                            );
                          })}
                        </View>

                        {/* Explanation block */}
                        <View style={styles.explanationBox}>
                          <View style={styles.explanationHeader}>
                            <Ionicons name="bulb" size={14} color="#6C63FF" />
                            <Text style={styles.explanationTitle}>AI Explanation</Text>
                          </View>
                          <Text style={styles.explanationText}>
                            {question.explanation}
                          </Text>
                        </View>
                      </Card.Content>
                    )}
                  </Card>
                );
              })}
            </View>
          )}
          {/* ── Logout Button ── */}
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={18} color="#FF5B5B" style={{ marginRight: 8 }} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>

        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  avatarBackground: {
    width: '100%',
    height: '100%',
    borderRadius: 45,
    backgroundColor: '#13131A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#262633',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 45,
  },
  username: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: '#FFFFFF',
    marginTop: 12,
  },
  userEmail: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#8A8A9E',
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 179, 0, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.25)',
    marginTop: 6,
  },
  streakText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    color: '#FFB300',
    marginLeft: 6,
  },
  statsGrid: {
    flexDirection: 'row',
    backgroundColor: '#13131A',
    borderWidth: 1.5,
    borderColor: '#262633',
    borderRadius: 20,
    paddingVertical: 16,
    marginBottom: 28,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statBoxBorder: {
    borderLeftWidth: 1,
    borderLeftColor: '#262633',
    borderRightWidth: 1,
    borderRightColor: '#262633',
  },
  statVal: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 20,
    color: '#FFFFFF',
  },
  statLbl: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 10,
    color: '#8A8A9E',
    marginTop: 4,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
  },
  badgesRow: {
    paddingBottom: 24,
  },
  badgeCard: {
    width: 130,
    backgroundColor: '#13131A',
    borderWidth: 1.5,
    borderColor: '#262633',
    borderRadius: 20,
    padding: 14,
    marginRight: 10,
    alignItems: 'center',
  },
  lockedBadgeCard: {
    opacity: 0.6,
  },
  badgeIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  lockedIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#262633',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  badgeTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 12,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  lockedText: {
    color: '#8A8A9E',
  },
  badgeDesc: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 9,
    color: '#8A8A9E',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 12,
  },
  emptyBookmarksCard: {
    backgroundColor: '#13131A',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#262633',
    paddingVertical: 24,
  },
  emptyBookmarksContent: {
    alignItems: 'center',
  },
  emptyBookmarksTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: 10,
  },
  emptyBookmarksSub: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#8A8A9E',
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 20,
    lineHeight: 16,
  },
  bookmarksContainer: {
    width: '100%',
  },
  bookmarkCard: {
    backgroundColor: '#13131A',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#262633',
    marginBottom: 8,
    overflow: 'hidden',
  },
  bookmarkCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  bookmarkLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  bookmarkQuestion: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
    color: '#FFFFFF',
    flex: 1,
  },
  unbookmarkBtn: {
    padding: 4,
  },
  bookmarkDetail: {
    borderTopWidth: 1,
    borderTopColor: '#262633',
    backgroundColor: '#0E0E14',
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  optionsBlock: {
    marginBottom: 12,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 4,
    paddingHorizontal: 8,
  },
  correctOptionRow: {
    backgroundColor: 'rgba(0, 217, 165, 0.08)',
    borderRadius: 8,
    paddingVertical: 4,
  },
  optionLetter: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 12,
    color: '#8A8A9E',
    marginRight: 6,
  },
  correctOptionLetter: {
    color: '#00D9A5',
  },
  optionText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 12,
    color: '#FFFFFF',
    flex: 1,
  },
  correctOptionText: {
    color: '#00D9A5',
    fontFamily: 'Poppins_600SemiBold',
  },
  explanationBox: {
    borderLeftWidth: 3,
    borderLeftColor: '#6C63FF',
    backgroundColor: '#13131A',
    padding: 10,
    borderRadius: 6,
    marginTop: 6,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  explanationTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 10,
    color: '#6C63FF',
    marginLeft: 6,
    textTransform: 'uppercase',
  },
  explanationText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#8A8A9E',
    lineHeight: 16,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 28,
    marginBottom: 8,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,91,91,0.3)',
    backgroundColor: 'rgba(255,91,91,0.07)',
  },
  logoutText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: '#FF5B5B',
  },
});
