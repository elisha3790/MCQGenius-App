// Quiz Configuration Settings Screen
import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity } from 'react-native';
import { Text, TextInput, Card } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import * as Animatable from 'react-native-animatable';
import { useApp } from '../context/AppContext';
import GradientHeader from '../components/GradientHeader';

/**
 * ConfigScreen - Allows users to customize the generated MCQ parameters.
 * Parameters include difficulty, count, timer limits, and optional topic focus.
 */
export default function ConfigScreen({ route, navigation }) {
  const { fileData } = route.params || {};
  const { triggerHaptic } = useApp();

  // State configurations
  const [mcqCount, setMcqCount] = useState(10);
  const [difficulty, setDifficulty] = useState('Medium');
  const [topicFilter, setTopicFilter] = useState('');
  const [timerLimit, setTimerLimit] = useState(20); // 10, 20, 30, or null (off)

  const handleDifficultySelect = (level) => {
    triggerHaptic('selection');
    setDifficulty(level);
  };

  const handleTimerSelect = (seconds) => {
    triggerHaptic('selection');
    setTimerLimit(seconds);
  };

  const handleStartGeneration = () => {
    triggerHaptic('heavy');

    // Package all active configurations
    const testConfig = {
      count: mcqCount,
      difficulty,
      topicFilter: topicFilter.trim() || 'entire document',
      timer: timerLimit,
    };

    // Transition to Generating Screen
    navigation.navigate('Generating', { 
      fileData, 
      testConfig 
    });
  };

  return (
    <View style={styles.container}>
      <GradientHeader 
        title="Quiz Settings" 
        subtitle={fileData?.name || 'Document.pdf'} 
        showBackButton={true} 
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* MCQ Count Slider */}
        <Animatable.View animation="fadeInUp" duration={600} style={styles.cardWrapper}>
          <Card style={styles.configCard}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Text style={styles.configLabel}>QUESTION COUNT</Text>
                <Text style={styles.configValue}>{mcqCount} Questions</Text>
              </View>
              
              <Slider
                style={styles.slider}
                minimumValue={5}
                maximumValue={50}
                step={1}
                value={mcqCount}
                onValueChange={(val) => setMcqCount(val)}
                minimumTrackTintColor="#6C63FF"
                maximumTrackTintColor="#262633"
                thumbTintColor="#6C63FF"
              />
              <View style={styles.sliderLabels}>
                <Text style={styles.sliderLabelText}>Min: 5</Text>
                <Text style={styles.sliderLabelText}>Max: 50</Text>
              </View>
            </Card.Content>
          </Card>
        </Animatable.View>

        {/* Difficulty Selection */}
        <Animatable.View animation="fadeInUp" delay={100} duration={600} style={styles.cardWrapper}>
          <Card style={styles.configCard}>
            <Card.Content>
              <Text style={styles.configLabel}>DIFFICULTY LEVEL</Text>
              <View style={styles.pillsRow}>
                {['Easy', 'Medium', 'Hard', 'Mixed'].map((level) => (
                  <TouchableOpacity
                    key={level}
                    activeOpacity={0.8}
                    onPress={() => handleDifficultySelect(level)}
                    style={[
                      styles.pill,
                      difficulty === level ? styles.activePill : styles.inactivePill,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        difficulty === level ? styles.activePillText : styles.inactivePillText,
                      ]}
                    >
                      {level}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card.Content>
          </Card>
        </Animatable.View>

        {/* Topic Filter */}
        <Animatable.View animation="fadeInUp" delay={200} duration={600} style={styles.cardWrapper}>
          <Card style={styles.configCard}>
            <Card.Content>
              <Text style={styles.configLabel}>TOPIC FILTER (OPTIONAL)</Text>
              <TextInput
                mode="outlined"
                placeholder="e.g., Photosynthesis, Chapter 3, Civil War"
                value={topicFilter}
                onChangeText={setTopicFilter}
                textColor="#FFFFFF"
                placeholderTextColor="#8A8A9E"
                outlineColor="#262633"
                activeOutlineColor="#6C63FF"
                style={styles.textInput}
              />
              <Text style={styles.helpText}>
                Focus Gemini only on specific pages, chapters, or concepts. Leave empty for the whole document.
              </Text>
            </Card.Content>
          </Card>
        </Animatable.View>

        {/* Timer Limits */}
        <Animatable.View animation="fadeInUp" delay={300} duration={600} style={styles.cardWrapper}>
          <Card style={styles.configCard}>
            <Card.Content>
              <Text style={styles.configLabel}>COUNTDOWN TIMER PER QUESTION</Text>
              <View style={styles.pillsRow}>
                {[
                  { label: '10s', value: 10 },
                  { label: '20s', value: 20 },
                  { label: '30s', value: 30 },
                  { label: 'Off', value: null },
                ].map((timerOption) => (
                  <TouchableOpacity
                    key={timerOption.label}
                    activeOpacity={0.8}
                    onPress={() => handleTimerSelect(timerOption.value)}
                    style={[
                      styles.pill,
                      timerLimit === timerOption.value ? styles.activePill : styles.inactivePill,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        timerLimit === timerOption.value ? styles.activePillText : styles.inactivePillText,
                      ]}
                    >
                      {timerOption.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card.Content>
          </Card>
        </Animatable.View>

        {/* Submit Generate Trigger */}
        <Animatable.View animation="fadeInUp" delay={400} duration={600} style={{ marginTop: 12 }}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={handleStartGeneration}
            style={styles.actionButtonWrapper}
          >
            <LinearGradient
              colors={['#6C63FF', '#9C47FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.actionButton}
            >
              <Ionicons name="flash" size={18} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.actionButtonText}>Generate MCQ Quiz</Text>
            </LinearGradient>
          </TouchableOpacity>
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
    paddingTop: 16,
    paddingBottom: 40,
  },
  cardWrapper: {
    marginBottom: 16,
  },
  configCard: {
    backgroundColor: '#13131A',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#262633',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  configLabel: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    color: '#8A8A9E',
    letterSpacing: 1,
  },
  configValue: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    color: '#6C63FF',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  sliderLabelText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 10,
    color: '#8A8A9E',
  },
  pillsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  pill: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  activePill: {
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
    borderColor: '#6C63FF',
  },
  inactivePill: {
    backgroundColor: '#0A0A0F',
    borderColor: '#262633',
  },
  pillText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
  },
  activePillText: {
    color: '#6C63FF',
  },
  inactivePillText: {
    color: '#8A8A9E',
  },
  textInput: {
    backgroundColor: '#0A0A0F',
    marginTop: 10,
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
  },
  helpText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#8A8A9E',
    marginTop: 8,
    lineHeight: 16,
  },
  actionButtonWrapper: {
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  actionButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
  },
  actionButtonText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
  },
});
