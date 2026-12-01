// PDF Upload and Picker Screen
import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Card, Button, ProgressBar, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as DocumentPicker from 'expo-document-picker';
import * as Animatable from 'react-native-animatable';
import { useApp } from '../context/AppContext';
import { convertPdfToBase64 } from '../services/pdfService';
import { uploadPdfToStorage } from '../services/firebaseService';
import GradientHeader from '../components/GradientHeader';

/**
 * UploadScreen - Prompts user to pick and upload a PDF document.
 * Uploads to Firebase Storage and prepares base64 encoding.
 */
export default function UploadScreen({ navigation }) {
  const { user, triggerHaptic } = useApp();
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);

  // Pick PDF file using expo-document-picker
  const handlePickDocument = async () => {
    try {
      setError(null);
      triggerHaptic('selection');

      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        
        // Basic validation: ensure file is PDF
        if (file.name.toLowerCase().endsWith('.pdf') || file.mimeType === 'application/pdf') {
          setSelectedFile(file);
          triggerHaptic('success');
        } else {
          setError('Invalid file type. Please select a PDF document.');
          triggerHaptic('error');
        }
      }
    } catch (err) {
      console.error('Document picking error:', err);
      setError('Could not access the file picker.');
      triggerHaptic('error');
    }
  };

  // Format bytes to KB or MB
  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB';
    const kb = bytes / 1024;
    if (kb < 1024) {
      return `${kb.toFixed(1)} KB`;
    }
    const mb = kb / 1024;
    return `${mb.toFixed(1)} MB`;
  };

  // Convert to Base64, upload to Storage, and proceed to configuration
  const handleUploadAndProceed = async () => {
    if (!selectedFile) return;

    try {
      setUploading(true);
      setError(null);
      setUploadProgress(0);
      triggerHaptic('heavy');

      // 1. Convert PDF to base64 locally in background
      console.log('Converting PDF to base64...');
      const base64Data = await convertPdfToBase64(selectedFile.uri);

      // 2. Upload to Firebase Storage (anonymous user account folder)
      let cloudUrl = '';
      if (user) {
        console.log('Uploading PDF to Firebase Storage...');
        cloudUrl = await uploadPdfToStorage(
          user.uid,
          selectedFile.uri,
          selectedFile.name,
          (progress) => setUploadProgress(progress / 100)
        );
      } else {
        throw new Error('User account is missing. Please restart the app.');
      }

      setUploading(false);
      triggerHaptic('success');

      // 3. Clear file slot and navigate to Config Screen
      const fileData = {
        name: selectedFile.name,
        size: selectedFile.size,
        cloudUrl,
        base64: base64Data,
      };
      
      setSelectedFile(null);
      navigation.navigate('Config', { fileData });

    } catch (err) {
      console.error('Upload flow failed:', err);
      setError(err.message || 'Failed to upload document. Please verify your connection.');
      setUploading(false);
      triggerHaptic('error');
    }
  };

  const handleClearSelection = () => {
    triggerHaptic('selection');
    setSelectedFile(null);
    setError(null);
  };

  return (
    <View style={styles.container}>
      <GradientHeader title="Upload Document" subtitle="Load study notes or textbooks" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Error panel */}
        {error ? (
          <Animatable.View animation="shake" style={styles.errorCard}>
            <Ionicons name="alert-circle" size={20} color="#FF5B5B" />
            <Text style={styles.errorText}>{error}</Text>
          </Animatable.View>
        ) : null}

        {/* Dynamic State Selection */}
        {!selectedFile ? (
          /* Empty/Initial Selection State */
          <Animatable.View animation="fadeIn" duration={600} style={styles.pickerSection}>
            <TouchableOpacity 
              activeOpacity={0.8}
              onPress={handlePickDocument}
              style={styles.pickerBox}
            >
              <LinearGradient
                colors={['rgba(108, 99, 255, 0.05)', 'rgba(156, 71, 255, 0.05)']}
                style={styles.pickerGradient}
              >
                <View style={styles.dashOutline}>
                  <Ionicons name="cloud-upload" size={54} color="#6C63FF" style={styles.uploadIcon} />
                  <Text style={styles.uploadTitle}>Choose a PDF File</Text>
                  <Text style={styles.uploadSubtitle}>Select document from your Android storage</Text>
                  <View style={styles.browseBadge}>
                    <Text style={styles.browseText}>BROWSE FILE</Text>
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
            
            <View style={styles.instructionList}>
              <Text style={styles.instructionHeader}>📄 Supported Formats & Rules:</Text>
              <Text style={styles.instructionItem}>• PDF format only is supported.</Text>
              <Text style={styles.instructionItem}>• Best results with text-based documents rather than scanned pages.</Text>
              <Text style={styles.instructionItem}>• Avoid encrypted/password-protected PDFs.</Text>
            </View>
          </Animatable.View>
        ) : (
          /* File Selected & Uploading State */
          <Animatable.View animation="zoomIn" duration={500} style={styles.fileSection}>
            <Card style={styles.fileCard}>
              <Card.Content style={styles.fileCardContent}>
                <View style={styles.fileHeader}>
                  <View style={styles.pdfBadge}>
                    <Ionicons name="document-text" size={32} color="#FFFFFF" />
                    <Text style={styles.pdfBadgeLabel}>PDF</Text>
                  </View>
                  {!uploading && (
                    <TouchableOpacity 
                      activeOpacity={0.7} 
                      onPress={handleClearSelection}
                      style={styles.closeButton}
                    >
                      <Ionicons name="close" size={20} color="#8A8A9E" />
                    </TouchableOpacity>
                  )}
                </View>

                <Text style={styles.fileName} numberOfLines={2}>
                  {selectedFile.name}
                </Text>
                <Text style={styles.fileSize}>
                  File Size: {formatFileSize(selectedFile.size)}
                </Text>

                {/* Progress bar visible while uploading */}
                {uploading ? (
                  <View style={styles.progressContainer}>
                    <Text style={styles.uploadingText}>
                      Uploading to cloud... {Math.round(uploadProgress * 100)}%
                    </Text>
                    <ProgressBar 
                      progress={uploadProgress} 
                      color="#6C63FF" 
                      style={styles.progressBar} 
                    />
                    <ActivityIndicator size="small" color="#6C63FF" style={{ marginTop: 12 }} />
                  </View>
                ) : (
                  <View style={styles.readyContainer}>
                    <View style={styles.checkRow}>
                      <Ionicons name="checkmark-circle" size={16} color="#00D9A5" />
                      <Text style={styles.readyText}>Document successfully loaded & ready!</Text>
                    </View>
                  </View>
                )}
              </Card.Content>
            </Card>

            {/* Action Trigger Button */}
            {!uploading && (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={handleUploadAndProceed}
                style={styles.actionButtonWrapper}
              >
                <LinearGradient
                  colors={['#6C63FF', '#9C47FF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.actionButton}
                >
                  <Text style={styles.actionButtonText}>Analyze & Continue</Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFF" style={{ marginLeft: 8 }} />
                </LinearGradient>
              </TouchableOpacity>
            )}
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
    paddingTop: 20,
    paddingBottom: 40,
  },
  errorCard: {
    backgroundColor: 'rgba(255, 91, 91, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 91, 91, 0.25)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  errorText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
    color: '#FF5B5B',
    marginLeft: 10,
    flex: 1,
  },
  pickerSection: {
    width: '100%',
  },
  pickerBox: {
    width: '100%',
    height: 250,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 24,
  },
  pickerGradient: {
    flex: 1,
  },
  dashOutline: {
    flex: 1,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#262633',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  uploadIcon: {
    marginBottom: 16,
  },
  uploadTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  uploadSubtitle: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#8A8A9E',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  browseBadge: {
    marginTop: 20,
    backgroundColor: 'rgba(108, 99, 255, 0.12)',
    borderWidth: 1,
    borderColor: '#6C63FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  browseText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 12,
    color: '#6C63FF',
    letterSpacing: 0.5,
  },
  instructionList: {
    backgroundColor: '#13131A',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#262633',
    padding: 18,
  },
  instructionHeader: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  instructionItem: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#8A8A9E',
    marginVertical: 4,
    lineHeight: 18,
  },
  fileSection: {
    width: '100%',
  },
  fileCard: {
    backgroundColor: '#13131A',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#262633',
    marginBottom: 24,
    elevation: 3,
  },
  fileCardContent: {
    padding: 20,
  },
  fileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  pdfBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF5B5B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  pdfBadgeLabel: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 11,
    color: '#FFFFFF',
    marginLeft: 6,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#262633',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileName: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
    lineHeight: 24,
  },
  fileSize: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
    color: '#8A8A9E',
    marginTop: 4,
  },
  progressContainer: {
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#262633',
    paddingTop: 16,
  },
  uploadingText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 12,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#262633',
  },
  readyContainer: {
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#262633',
    paddingTop: 16,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readyText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 12,
    color: '#00D9A5',
    marginLeft: 6,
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
