import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Button } from '@/components/ui/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AudioService } from '@/services/audio';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface AudioRecorderProps {
  onRecordingComplete: (uri: string) => void;
  onError: (error: string) => void;
}

export function AudioRecorder({ onRecordingComplete, onError }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const colorScheme = useColorScheme();
  const tintColor = useThemeColor({}, 'tint');
  const backgroundColor = useThemeColor({}, 'background');

  useEffect(() => {
    checkPermissions();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    let startTime = 0;
    
    if (isRecording) {
      startTime = Date.now();
      interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        setRecordingDuration(elapsed);
      }, 1000);
    } else {
      setRecordingDuration(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const checkPermissions = async () => {
    const granted = await AudioService.requestPermissions();
    setHasPermission(granted);
    if (!granted) {
      onError('Microphone permission is required to record audio');
    }
  };

  const handleStartRecording = async () => {
    try {
      if (hasPermission === false) {
        await checkPermissions();
        return;
      }

      await AudioService.startRecording();
      setIsRecording(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to start recording';
      onError(message);
    }
  };

  const handleStopRecording = async () => {
    try {
      const uri = await AudioService.stopRecording();
      setIsRecording(false);
      onRecordingComplete(uri);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to stop recording';
      onError(message);
      setIsRecording(false);
    }
  };

  const handleCancelRecording = async () => {
    try {
      await AudioService.cancelRecording();
      setIsRecording(false);
      setRecordingDuration(0);
    } catch (error) {
      console.error('Error canceling recording:', error);
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (hasPermission === false) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.errorText}>
          Microphone permission is required. Please enable it in settings.
        </ThemedText>
        <Button title="Request Permission" onPress={checkPermissions} icon="mic" style={styles.button} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {isRecording ? (
        <>
          <View style={styles.recordingContainer}>
            <View style={[styles.recordingIndicator, { backgroundColor: '#dc3545' }]} />
            <ThemedText style={styles.recordingText}>
              Recording: {formatDuration(recordingDuration)}
            </ThemedText>
          </View>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.iconButton, styles.stopButton, { backgroundColor: '#dc3545' }]}
              onPress={handleStopRecording}
              activeOpacity={0.8}
            >
              <MaterialIcons name="stop" size={28} color="#fff" />
              <ThemedText style={styles.iconButtonText}>Stop</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, styles.cancelButton, { borderColor: Colors[colorScheme ?? 'light'].icon }]}
              onPress={handleCancelRecording}
              activeOpacity={0.8}
            >
              <MaterialIcons name="close" size={24} color={Colors[colorScheme ?? 'light'].text} />
              <ThemedText style={[styles.iconButtonText, { color: Colors[colorScheme ?? 'light'].text }]}>
                Cancel
              </ThemedText>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <TouchableOpacity
          style={[
            styles.recordButton,
            colorScheme === 'dark' ? styles.recordButtonDark : styles.recordButtonLight,
          ]}
          onPress={handleStartRecording}
          activeOpacity={0.8}
        >
          <View style={styles.recordButtonContent}>
            <View
              style={[
                styles.recordIconContainer,
                colorScheme === 'dark' ? styles.recordIconDark : styles.recordIconLight,
              ]}
            >
              <MaterialIcons
                name="mic"
                size={32}
                color={colorScheme === 'dark' ? '#fff' : '#11181C'}
              />
            </View>
            <ThemedText
              style={[
                styles.recordButtonText,
                colorScheme === 'dark' ? styles.recordButtonTextDark : styles.recordButtonTextLight,
              ]}
            >
              Start Recording
            </ThemedText>
          </View>
        </TouchableOpacity>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    backgroundColor: 'rgba(128, 128, 128, 0.05)',
  },
  recordButton: {
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  recordButtonDark: {
    backgroundColor: '#1a1a1a',
  },
  recordButtonLight: {
    backgroundColor: '#ffffff',
  },
  recordButtonContent: {
    alignItems: 'center',
    gap: 12,
  },
  recordIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordIconDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  recordIconLight: {
    backgroundColor: 'rgba(17, 24, 28, 0.06)',
  },
  recordButtonText: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  recordButtonTextDark: {
    color: '#ffffff',
  },
  recordButtonTextLight: {
    color: '#11181C',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  iconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
    minHeight: 56,
  },
  stopButton: {
    flex: 2,
    shadowColor: '#dc3545',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  iconButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  recordingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  recordingIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
    shadowColor: '#dc3545',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 4,
  },
  recordingText: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  errorText: {
    textAlign: 'center',
    marginBottom: 16,
    color: '#dc3545',
    fontSize: 14,
  },
});
