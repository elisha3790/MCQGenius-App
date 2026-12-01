// Immersive Loading & MCQ Generation Screen
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, BackHandler } from 'react-native';
import { Text, ActivityIndicator, Button, Card } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';
import { useApp } from '../context/AppContext';
import { generateMCQs } from '../services/geminiService';
import { getPdfHash, getGeneratedQuestions, saveGeneratedQuestions } from '../services/firebaseService';

// Cycling progress messages for high-quality UX
const STATUS_MESSAGES = [
  'Reading PDF structure...',
  'Extracting core context & concepts...',
  'Enforcing uniqueness criteria...',
  'Avoiding duplicate questions...',
  'Consulting Gemini 1.5 Flash...',
  'Generating bespoke MCQs...',
  'Validating correct answer keys...',
  'Checking explanation metadata...',
  'Finalizing quiz parameters...',
];

/**
 * GeneratingScreen - Renders a gamified progress overlay while requesting AI MCQs.
 * Prevents user back navigation during generation.
 */
export default function GeneratingScreen({ route, navigation }) {
  const { fileData, testConfig } = route.params || {};
  const { triggerHaptic } = useApp();

  const [statusIdx, setStatusIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Disable hardware back button on Android
  useEffect(() => {
    const backAction = () => {
      // Return true to prevent default back action
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, []);

  // Cycle through status messages
  useEffect(() => {
    if (!loading) return;

    const interval = setInterval(() => {
      setStatusIdx((prev) => (prev + 1) % STATUS_MESSAGES.length);
    }, 2800);

    return () => clearInterval(interval);
  }, [loading]);

  // Main generation orchestrator
  const startGenerationFlow = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Initiating AI MCQ Generation...');
      
      // 1. Create a unique identifier hash for this PDF
      const pdfHash = getPdfHash(fileData.name, fileData.size);

      // 2. Fetch previously generated questions from Firestore
      console.log('Fetching previous questions to ensure uniqueness...');
      const previousQuestions = await getGeneratedQuestions(pdfHash);

      // 3. Call Gemini service
      console.log('Calling Gemini API via service...');
      const mcqs = await generateMCQs(
        fileData.base64,
        testConfig.count,
        testConfig.difficulty,
        testConfig.topicFilter,
        previousQuestions
      );

      // 4. Save newly generated questions back to Firestore for future uniqueness
      const newQuestionTexts = mcqs.map(q => q.question);
      await saveGeneratedQuestions(pdfHash, newQuestionTexts);

      triggerHaptic('success');
      setLoading(false);

      // 5. Navigate to Test Quiz Player Screen
      navigation.replace('Test', {
        questions: mcqs,
        pdfName: fileData.name,
        timer: testConfig.timer,
        difficulty: testConfig.difficulty,
      });

    } catch (err) {
      console.error('Generation flow error:', err);
      setError(err.message || 'An unexpected error occurred during generation.');
      setLoading(false);
      triggerHaptic('error');
    }
  };

  useEffect(() => {
    startGenerationFlow();
  }, []);

  const handleRetry = () => {
    triggerHaptic('selection');
    startGenerationFlow();
  };

  const handleGoBack = () => {
    triggerHaptic('selection');
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      {loading ? (
        /* Generation Active Loading View */
        <View style={styles.loadingContainer}>
          <Animatable.View 
            animation="pulse" 
            iterationCount="infinite" 
            duration={1500} 
            style={styles.globeContainer}
          >
            <LinearGradient
              colors={['#6C63FF', '#9C47FF']}
              style={styles.globeGradient}
            >
              <Ionicons name="brain" size={54} color="#FFF" />
            </LinearGradient>
          </Animatable.View>

          <ActivityIndicator size="large" color="#6C63FF" style={styles.spinner} />
          
          <Animatable.Text 
            animation="fadeInUp" 
            duration={800} 
            style={styles.generatingTitle}
          >
            MCQGenius AI Active
          </Animatable.Text>

          {/* Fading Status Message */}
          <View style={styles.messageBox}>
            <Text style={styles.statusMessage}>
              {STATUS_MESSAGES[statusIdx]}
            </Text>
          </View>
        </View>
      ) : error ? (
        /* Generation Failure Error View */
        <Animatable.View animation="fadeIn" duration={600} style={styles.errorContainer}>
          <Card style={styles.errorCard}>
            <Card.Content style={styles.errorContent}>
              <View style={styles.errorIconBg}>
                <Ionicons name="close-circle" size={48} color="#FF5B5B" />
              </View>
              
              <Text style={styles.errorTitle}>Generation Failed</Text>
              
              <Text style={styles.errorDetail}>
                {error}
              </Text>
              
              <View style={styles.buttonRow}>
                <Button 
                  mode="outlined" 
                  onPress={handleGoBack}
                  textColor="#8A8A9E"
                  style={styles.backBtn}
                  labelStyle={styles.btnLabel}
                >
                  Go Back
                </Button>
                <Button 
                  mode="contained" 
                  onPress={handleRetry}
                  buttonColor="#6C63FF"
                  style={styles.retryBtn}
                  labelStyle={styles.btnLabel}
                >
                  Try Again
                </Button>
              </View>
            </Card.Content>
          </Card>
        </Animatable.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loadingContainer: {
    alignItems: 'center',
    width: '100%',
  },
  globeContainer: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 12,
    marginBottom: 32,
  },
  globeGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spinner: {
    marginBottom: 24,
  },
  generatingTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 20,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  messageBox: {
    height: 40,
    justifyContent: 'center',
    marginTop: 10,
  },
  statusMessage: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
    color: '#8A8A9E',
    textAlign: 'center',
  },
  errorContainer: {
    width: '100%',
  },
  errorCard: {
    backgroundColor: '#13131A',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#262633',
    elevation: 4,
  },
  errorContent: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  errorIconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 91, 91, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  errorTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: '#FFFFFF',
  },
  errorDetail: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#8A8A9E',
    textAlign: 'center',
    marginVertical: 16,
    lineHeight: 18,
    paddingHorizontal: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  backBtn: {
    flex: 1,
    marginRight: 8,
    borderColor: '#262633',
    borderRadius: 14,
    paddingVertical: 4,
  },
  retryBtn: {
    flex: 1,
    marginLeft: 8,
    borderRadius: 14,
    paddingVertical: 4,
  },
  btnLabel: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
  },
});
