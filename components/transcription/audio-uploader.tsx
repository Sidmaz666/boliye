import React from 'react';
import { StyleSheet, Alert, TouchableOpacity, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as DocumentPicker from 'expo-document-picker';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { StorageService } from '@/services/storage';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface AudioUploaderProps {
  onFileSelected: (uri: string, fileName: string) => void;
  onError: (error: string) => void;
}

export function AudioUploader({ onFileSelected, onError }: AudioUploaderProps) {
  const colorScheme = useColorScheme();
  const tintColor = useThemeColor({}, 'tint');

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['audio/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      const file = result.assets[0];
      if (!file) {
        onError('No file selected');
        return;
      }

      // Validate file type
      const validExtensions = ['.wav', '.mp3', '.m4a', '.ogg', '.flac', '.webm'];
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      
      if (!validExtensions.some(ext => file.name.toLowerCase().endsWith(ext))) {
        Alert.alert(
          'Invalid File Type',
          'Please select an audio file (wav, mp3, m4a, ogg, flac, webm)'
        );
        return;
      }

      // Save to permanent storage
      const savedUri = await StorageService.saveAudioFile(file.uri, file.name);
      onFileSelected(savedUri, file.name);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to pick file';
      onError(message);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <TouchableOpacity
        style={styles.uploadButton}
        onPress={handlePickDocument}
        activeOpacity={0.8}
      >
        <View style={styles.uploadButtonContent}>
          <View style={[styles.uploadIconContainer, { backgroundColor: tintColor + '20' }]}>
            <MaterialIcons name="cloud-upload" size={28} color={tintColor} />
          </View>
          <ThemedText style={[styles.uploadButtonText, { color: tintColor }]}>
            Upload Audio File
          </ThemedText>
        </View>
      </TouchableOpacity>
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
  uploadButton: {
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  uploadButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  uploadIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadButtonText: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
