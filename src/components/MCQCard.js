// Bookmarkable MCQ Question Card Component
import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import * as Animatable from 'react-native-animatable';

/**
 * MCQCard - A premium, bookmarkable MCQ card.
 * Detects long-presses to toggle bookmark state with a tactile response.
 * 
 * @param {object} question - MCQ object containing question text, topic, etc.
 * @param {React.ReactNode} children - Option buttons or extra review fields.
 */
export default function MCQCard({ question, children }) {
  const { bookmarks, toggleBookmark } = useApp();
  const isBookmarked = bookmarks.some((b) => b.id === question.id);

  const handleLongPress = () => {
    toggleBookmark(question);
  };

  return (
    <TouchableOpacity
      activeOpacity={0.95}
      onLongPress={handleLongPress}
      style={styles.container}
    >
      <Card style={styles.card}>
        <Card.Content style={styles.cardContent}>
          {/* Header containing topic and bookmark flag */}
          <View style={styles.header}>
            <View style={styles.topicBadge}>
              <Text style={styles.topicText}>{question.topic || 'General'}</Text>
            </View>
            
            {isBookmarked ? (
              <Animatable.View animation="bounceIn" duration={500}>
                <Ionicons name="bookmark" size={22} color="#6C63FF" />
              </Animatable.View>
            ) : (
              <Ionicons name="bookmark-outline" size={18} color="#262633" />
            )}
          </View>

          {/* Question text */}
          <Text style={styles.questionText}>{question.question}</Text>

          {/* Answer options render here */}
          <View style={styles.optionsContainer}>{children}</View>

          {/* Prompt informing user about long-press feature */}
          <View style={styles.footer}>
            <Ionicons name="information-circle-outline" size={14} color="#8A8A9E" />
            <Text style={styles.footerText}>Long-press question to bookmark</Text>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    width: '100%',
  },
  card: {
    backgroundColor: '#13131A',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#262633',
    elevation: 3,
  },
  cardContent: {
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  topicBadge: {
    backgroundColor: 'rgba(108, 99, 255, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(108, 99, 255, 0.25)',
  },
  topicText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    color: '#6C63FF',
    textTransform: 'uppercase',
  },
  questionText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 16,
    color: '#FFFFFF',
    lineHeight: 24,
    marginBottom: 20,
  },
  optionsContainer: {
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#262633',
    paddingTop: 12,
  },
  footerText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#8A8A9E',
    marginLeft: 6,
  },
});
