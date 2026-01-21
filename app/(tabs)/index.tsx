import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AudioRecorder } from '@/components/transcription/audio-recorder';
import { AudioUploader } from '@/components/transcription/audio-uploader';
import { TranscriptionForm } from '@/components/transcription/transcription-form';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranscription } from '@/hooks/use-transcription';
import { AudioService } from '@/services/audio';
import { StorageService } from '@/services/storage';
import { router, useNavigation } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TranscriptionScreen() {
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [audioFileName, setAudioFileName] = useState<string>('');
  const [inputMethod, setInputMethod] = useState<'record' | 'upload' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tipIndex, setTipIndex] = useState(0);
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  
  const {
    loading,
    error: transcriptionError,
    result,
    params,
    setParams,
    transcribe,
    reset,
  } = useTranscription();

  const loadingTipsMessages = [
    'Record in a quiet environment with minimal background noise.',
    'Speak clearly and keep the microphone close to your mouth.',
    'For long recordings, prefer uploads over live recording when possible.',
  ];

  useEffect(() => {
    StorageService.initialize();
  }, []);

  // Hide tab bar while transcribing to avoid accidental navigation
  useEffect(() => {
    navigation.setOptions({
      tabBarStyle: loading ? { display: 'none' } : undefined,
    });
  }, [loading, navigation]);

  // Rotate tips while loading
  useEffect(() => {
    if (!loading) {
      setTipIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % loadingTipsMessages.length);
    }, 2500);

    return () => clearInterval(interval);
  }, [loading, loadingTipsMessages.length]);

  const handleRecordingComplete = (uri: string) => {
    setAudioUri(uri);
    setAudioFileName(`recording_${Date.now()}.m4a`);
    setInputMethod('record');
    setError(null);
  };

  const handleFileSelected = (uri: string, fileName: string) => {
    setAudioUri(uri);
    setAudioFileName(fileName);
    setInputMethod('upload');
    setError(null);
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    Alert.alert('Error', errorMessage);
  };

  const handleTranscribe = async () => {
    if (!audioUri) {
      Alert.alert('Error', 'Please record or upload an audio file first');
      return;
    }

    try {
      const { record } = await transcribe(audioUri, params);
      // Navigate to details page after successful transcription
      if (record) {
        router.push({
          pathname: '/modal',
          params: { recordId: record.id },
        });
        // Reset the form
        handleReset();
      }
    } catch (err) {
      // Error is already set by the hook
      console.error('Transcription error:', err);
    }
  };

  const handlePlayAudio = async () => {
    if (!audioUri || loading) return;
    try {
      await AudioService.playAudio(audioUri);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to play audio';
      Alert.alert('Error', message);
    }
  };

  const handleReset = () => {
    setAudioUri(null);
    setAudioFileName('');
    setInputMethod(null);
    setError(null);
    reset();
  };

  const displayError = error || transcriptionError;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ThemedView style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
        {!audioUri && (
          <>
            <AudioRecorder
              onRecordingComplete={handleRecordingComplete}
              onError={handleError}
            />

            <ThemedText style={styles.divider}>OR</ThemedText>

            <AudioUploader
              onFileSelected={handleFileSelected}
              onError={handleError}
            />
          </>
        )}

        {audioUri && !result && (
          <>
            <ThemedView style={styles.audioInfo}>
              <ThemedText type="defaultSemiBold" style={styles.audioFileName} numberOfLines={2}>
                {audioFileName}
              </ThemedText>
              <View style={styles.audioActions}>
                <Button
                  title="Change File"
                  onPress={handleReset}
                  variant="secondary"
                  icon="close"
                  disabled={loading}
                  style={styles.changeButton}
                />
                <Button
                  title="Play"
                  onPress={handlePlayAudio}
                  variant="primary"
                  icon="play-arrow"
                  disabled={loading}
                  style={styles.playButton}
                />
              </View>
            </ThemedView>

            <Button
              title={loading ? 'Transcribing...' : 'Transcribe'}
              onPress={handleTranscribe}
              variant="primary"
              icon="text-fields"
              loading={loading}
              disabled={loading}
              style={styles.transcribeButton}
            />

            <TranscriptionForm params={params} onParamsChange={setParams} />

            {displayError && (
              <ThemedView style={styles.errorContainer}>
                <ThemedText style={styles.errorText}>{displayError}</ThemedText>
              </ThemedView>
            )}
          </>
        )}

        </ScrollView>

        {loading && (
          <View
            style={[
              styles.loadingOverlay,
              {
                // Fully opaque page-style background using theme colors (no transparency)
                backgroundColor:
                  colorScheme === 'dark'
                    ? Colors.dark.background
                    : Colors.light.background,
              },
            ]}
            pointerEvents="auto"
          >
            <View style={styles.loadingContent}>
              <ActivityIndicator
                size="large"
                color={Colors[colorScheme ?? 'light'].tint}
              />
              <ThemedText style={styles.loadingMainText}>
                Transcribing your audio...
              </ThemedText>

              <View style={styles.loadingTips}>
                <ThemedText type="defaultSemiBold" style={styles.loadingTitle}>
                  Tips for better transcriptions
                </ThemedText>
                <ThemedText style={styles.loadingTipText}>
                  {loadingTipsMessages[tipIndex]}
                </ThemedText>
              </View>
            </View>
          </View>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    flexGrow: 1,
    justifyContent: 'center',
  },
  divider: {
    textAlign: 'center',
    marginVertical: 16,
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.5,
  },
  audioInfo: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
  },
  audioFileName: {
    fontSize: 16,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  audioActions: {
    flexDirection: 'row',
    gap: 8,
  },
  changeButton: {
    flex: 1,
  },
  playButton: {
    flex: 1,
  },
  errorContainer: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(220, 53, 69, 0.1)',
    marginBottom: 16,
  },
  errorText: {
    color: '#dc3545',
    fontSize: 14,
  },
  transcribeButton: {
    marginTop: 8,
    marginBottom: 24,
  },
  resultActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 9999,
  },
  loadingContent: {
    alignItems: 'center',
  },
  loadingMainText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
  },
  loadingTips: {
    marginTop: 24,
    width: '100%',
    alignItems: 'center',
  },
  loadingTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingTipText: {
    fontSize: 14,
    marginBottom: 4,
    opacity: 0.8,
    textAlign: 'center',
  },
});
