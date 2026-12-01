// Test History Log Screen
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { Text, Card, Chip, ActivityIndicator, IconButton, Portal, Dialog, Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { useApp } from '../context/AppContext';
import { getUserTests, deleteTestResult } from '../services/firebaseService';
import GradientHeader from '../components/GradientHeader';

/**
 * HistoryScreen - Lists previous quiz results with advanced filtering.
 * Supports swiping/tapping to delete test logs.
 */
export default function HistoryScreen({ navigation }) {
  const { user, cachedTests, triggerHaptic } = useApp();
  const [tests, setTests] = useState([]);
  const [filteredTests, setFilteredTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');

  // Deletion state
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [testToDelete, setTestToDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null); // animates slide-out

  const loadHistory = async () => {
    if (!user) return;
    try {
      setLoading(true);
      setError(null);
      
      const userTests = await getUserTests(user.uid);
      setTests(userTests);
      setFilteredTests(userTests);
    } catch (err) {
      console.warn('Failed to load history from cloud, falling back to cache:', err);
      setTests(cachedTests);
      setFilteredTests(cachedTests);
      setError('Offline mode: displaying locally cached tests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [user, cachedTests]);

  // Apply filters on search query or difficulty change
  useEffect(() => {
    let result = [...tests];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.pdfName?.toLowerCase().includes(query)
      );
    }

    if (selectedDifficulty !== 'All') {
      result = result.filter(item => 
        item.difficulty === selectedDifficulty
      );
    }

    setFilteredTests(result);
  }, [searchQuery, selectedDifficulty, tests]);

  const handleSelectTest = (test) => {
    triggerHaptic('selection');
    navigation.navigate('Result', {
      score: test.score,
      questions: test.questions,
      answers: test.answers || [],
      pdfName: test.pdfName || 'Document.pdf',
      difficulty: test.difficulty || 'Medium',
      isReviewOnly: true,
    });
  };

  const promptDeleteTest = (test, event) => {
    // Prevent selecting the card
    event.stopPropagation();
    triggerHaptic('heavy');
    setTestToDelete(test);
    setDeleteDialogVisible(true);
  };

  const handleDeleteConfirm = async () => {
    if (!testToDelete) return;
    
    const targetId = testToDelete.id;
    setDeleteDialogVisible(false);
    setDeletingId(targetId); // starts the slide-out fade animation
    triggerHaptic('success');

    try {
      // 1. Delete in Firestore
      if (user && !targetId.startsWith('local_')) {
        await deleteTestResult(targetId);
      }
      
      // 2. Clear from local state
      setTimeout(() => {
        setTests(prev => prev.filter(t => t.id !== targetId));
        setTestToDelete(null);
        setDeletingId(null);
      }, 400); // match fade-out animation length

    } catch (err) {
      console.error('Delete failed:', err);
      setDeletingId(null);
      setError('Could not delete test. Try again.');
      triggerHaptic('error');
    }
  };

  const renderTestItem = ({ item }) => {
    const isDeleting = item.id === deletingId;
    const accentColor = item.score >= 75 ? '#00D9A5' : item.score >= 50 ? '#FFB300' : '#FF5B5B';

    return (
      <Animatable.View 
        animation={isDeleting ? 'fadeOutLeft' : 'fadeInUp'} 
        duration={350}
        style={styles.cardContainer}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handleSelectTest(item)}
        >
          <Card style={styles.testCard}>
            <Card.Content style={styles.testCardContent}>
              <View style={styles.cardLeft}>
                <View style={styles.iconCircle}>
                  <Ionicons name="document-text" size={22} color="#6C63FF" />
                </View>
                <View style={styles.infoCol}>
                  <Text style={styles.pdfName} numberOfLines={1}>
                    {item.pdfName}
                  </Text>
                  <View style={styles.badgeRow}>
                    <Text style={styles.difficultyBadge}>{item.difficulty}</Text>
                    <Text style={styles.dateText}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.cardRight}>
                <View style={styles.scoreCol}>
                  <Text style={[styles.scorePercent, { color: accentColor }]}>
                    {item.score}%
                  </Text>
                  <Text style={styles.scoreLabel}>Score</Text>
                </View>
                
                <IconButton
                  icon="trash-can-outline"
                  iconColor="#FF5B5B"
                  size={20}
                  onPress={(e) => promptDeleteTest(item, e)}
                  style={styles.deleteBtn}
                />
              </View>
            </Card.Content>
          </Card>
        </TouchableOpacity>
      </Animatable.View>
    );
  };

  return (
    <View style={styles.container}>
      <GradientHeader title="Test History" subtitle="Your complete learning progress" />

      {/* Filter Toolbar Container */}
      <View style={styles.toolbar}>
        {/* Modern Search bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#8A8A9E" style={styles.searchIcon} />
          <TextInput
            placeholder="Search documents..."
            placeholderTextColor="#8A8A9E"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close" size={18} color="#8A8A9E" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Horizontal scroll Difficulty chips */}
        <View style={styles.chipRow}>
          {['All', 'Easy', 'Medium', 'Hard', 'Mixed'].map((level) => (
            <Chip
              key={level}
              selected={selectedDifficulty === level}
              onPress={() => {
                triggerHaptic('selection');
                setSelectedDifficulty(level);
              }}
              style={[
                styles.chip,
                selectedDifficulty === level ? styles.activeChip : styles.inactiveChip,
              ]}
              textStyle={[
                styles.chipText,
                selectedDifficulty === level ? styles.activeChipText : styles.inactiveChipText,
              ]}
              showSelectedOverlay={false}
              showSelectedIndicator={false}
            >
              {level}
            </Chip>
          ))}
        </View>
      </View>

      {/* Offline Alert Box */}
      {error ? (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline" size={14} color="#FFB300" />
          <Text style={styles.offlineText}>{error}</Text>
        </View>
      ) : null}

      {/* Dynamic List State */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6C63FF" />
        </View>
      ) : filteredTests.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={64} color="#8A8A9E" style={{ opacity: 0.4 }} />
          <Text style={styles.emptyTitle}>No matching test results</Text>
          <Text style={styles.emptySub}>
            {tests.length === 0 
              ? "Generate a quiz from the Upload tab to start saving records!"
              : "Try adjusting your search query or difficulty filters."
            }
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTests}
          keyExtractor={(item) => item.id}
          renderItem={renderTestItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Dialog Confirmation Modal */}
      <Portal>
        <Dialog 
          visible={deleteDialogVisible} 
          onDismiss={() => setDeleteDialogVisible(false)}
          style={styles.dialog}
        >
          <Dialog.Title style={styles.dialogTitle}>Delete Test Result?</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogText}>
              Are you sure you want to permanently delete the quiz results for "{testToDelete?.pdfName}"? This action cannot be undone.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button 
              onPress={() => setDeleteDialogVisible(false)}
              textColor="#8A8A9E"
              labelStyle={styles.dialogBtnLabel}
            >
              Cancel
            </Button>
            <Button 
              onPress={handleDeleteConfirm}
              textColor="#FF5B5B"
              labelStyle={styles.dialogBtnLabel}
            >
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  toolbar: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
    backgroundColor: '#0A0A0F',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#13131A',
    borderWidth: 1.5,
    borderColor: '#262633',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
    color: '#FFFFFF',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  chip: {
    marginRight: 6,
    marginVertical: 4,
    borderRadius: 10,
  },
  activeChip: {
    backgroundColor: '#6C63FF',
  },
  inactiveChip: {
    backgroundColor: '#13131A',
    borderColor: '#262633',
    borderWidth: 1,
  },
  chipText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
  },
  activeChipText: {
    color: '#FFFFFF',
  },
  inactiveChipText: {
    color: '#8A8A9E',
  },
  offlineBanner: {
    backgroundColor: 'rgba(255, 179, 0, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.2)',
  },
  offlineText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 11,
    color: '#FFB300',
    marginLeft: 6,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 30,
  },
  cardContainer: {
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
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoCol: {
    flex: 1,
  },
  pdfName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: '#FFFFFF',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  difficultyBadge: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 9,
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
  cardRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreCol: {
    alignItems: 'center',
    width: 44,
    marginRight: 4,
  },
  scorePercent: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 17,
  },
  scoreLabel: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 9,
    color: '#8A8A9E',
  },
  deleteBtn: {
    margin: 0,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 16,
  },
  emptySub: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#8A8A9E',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  dialog: {
    backgroundColor: '#13131A',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#262633',
  },
  dialogTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: '#FFFFFF',
  },
  dialogText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: '#8A8A9E',
    lineHeight: 20,
  },
  dialogBtnLabel: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
  },
});
