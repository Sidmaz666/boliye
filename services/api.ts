import { TranscriptionParams, TranscriptionResponse } from '@/types/transcription';
import { API_BASE_URL } from '@/constants/languages';
import * as FileSystem from 'expo-file-system/legacy';

export class TranscriptionAPI {
  private static readonly BASE_URL = API_BASE_URL;

  static async transcribe(
    audioUri: string,
    params: TranscriptionParams
  ): Promise<TranscriptionResponse> {
    try {
      const formData = new FormData();
      
      // Read file as blob
      const fileInfo = await FileSystem.getInfoAsync(audioUri);
      if (!fileInfo.exists) {
        throw new Error('Audio file not found');
      }

      const fileUri = audioUri;
      const fileName = fileUri.split('/').pop() || 'audio.wav';
      const fileType = this.getMimeType(fileName);

      // @ts-ignore - FormData in React Native
      formData.append('file', {
        uri: fileUri,
        type: fileType,
        name: fileName,
      } as any);

      formData.append('task', params.task);
      
      if (params.language !== 'auto') {
        formData.append('language', params.language);
      }
      
      formData.append('vad_filter', params.vadFilter.toString());
      formData.append('word_timestamps', params.wordTimestamps.toString());
      formData.append('temperature', params.temperature.toString());

      if (params.initialPrompt) {
        formData.append('initial_prompt', params.initialPrompt);
      }

      const response = await fetch(`${this.BASE_URL}/v1/transcribe`, {
        method: 'POST',
        body: formData,
        headers: {
          'accept': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      return data as TranscriptionResponse;
    } catch (error) {
      console.error('Transcription API error:', error);
      throw error;
    }
  }

  private static getMimeType(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      'wav': 'audio/wav',
      'mp3': 'audio/mpeg',
      'm4a': 'audio/mp4',
      'ogg': 'audio/ogg',
      'flac': 'audio/flac',
      'webm': 'audio/webm',
    };
    return mimeTypes[extension || ''] || 'audio/wav';
  }

  static async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.BASE_URL}/health`);
      return response.ok;
    } catch {
      return false;
    }
  }
}
