import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { TranscriptionRecord } from '@/types/transcription';

const STORAGE_KEYS = {
  TRANSCRIPTIONS: '@transcriptions',
  AUDIO_DIR: 'audio',
};

export class StorageService {
  private static audioDir = `${FileSystem.documentDirectory}${STORAGE_KEYS.AUDIO_DIR}/`;

  static async initialize(): Promise<void> {
    const dirInfo = await FileSystem.getInfoAsync(this.audioDir);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(this.audioDir, { intermediates: true });
    }
  }

  static async saveTranscription(record: TranscriptionRecord): Promise<void> {
    try {
      const records = await this.getAllTranscriptions();
      records.unshift(record);
      await AsyncStorage.setItem(STORAGE_KEYS.TRANSCRIPTIONS, JSON.stringify(records));
    } catch (error) {
      console.error('Error saving transcription:', error);
      throw error;
    }
  }

  static async getAllTranscriptions(): Promise<TranscriptionRecord[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.TRANSCRIPTIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading transcriptions:', error);
      return [];
    }
  }

  static async getTranscription(id: string): Promise<TranscriptionRecord | null> {
    try {
      const records = await this.getAllTranscriptions();
      return records.find(r => r.id === id) || null;
    } catch (error) {
      console.error('Error getting transcription:', error);
      return null;
    }
  }

  static async deleteTranscription(id: string): Promise<void> {
    try {
      const records = await this.getAllTranscriptions();
      const record = records.find(r => r.id === id);
      
      if (record) {
        // Delete audio file
        try {
          const fileInfo = await FileSystem.getInfoAsync(record.audioUri);
          if (fileInfo.exists) {
            await FileSystem.deleteAsync(record.audioUri, { idempotent: true });
          }
        } catch (error) {
          console.warn('Error deleting audio file:', error);
        }
      }

      const filtered = records.filter(r => r.id !== id);
      await AsyncStorage.setItem(STORAGE_KEYS.TRANSCRIPTIONS, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error deleting transcription:', error);
      throw error;
    }
  }

  static async saveAudioFile(sourceUri: string, fileName: string): Promise<string> {
    try {
      const destUri = `${this.audioDir}${Date.now()}_${fileName}`;
      await FileSystem.copyAsync({
        from: sourceUri,
        to: destUri,
      });
      return destUri;
    } catch (error) {
      console.error('Error saving audio file:', error);
      throw error;
    }
  }

  static async clearAll(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.TRANSCRIPTIONS);
      const dirInfo = await FileSystem.getInfoAsync(this.audioDir);
      if (dirInfo.exists) {
        await FileSystem.deleteAsync(this.audioDir, { idempotent: true });
        await this.initialize();
      }
    } catch (error) {
      console.error('Error clearing storage:', error);
      throw error;
    }
  }
}
