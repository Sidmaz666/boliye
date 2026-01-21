import { Audio, Recording } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { StorageService } from './storage';

export class AudioService {
  private static recording: Recording | null = null;
  private static sound: Audio.Sound | null = null;

  static async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting audio permissions:', error);
      return false;
    }
  }

  static async startRecording(): Promise<string> {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      this.recording = recording;
      return 'Recording started';
    } catch (error) {
      console.error('Error starting recording:', error);
      throw new Error('Failed to start recording');
    }
  }

  static async stopRecording(): Promise<string> {
    try {
      if (!this.recording) {
        throw new Error('No active recording');
      }

      await this.recording.stopAndUnloadAsync();
      const uri = this.recording.getURI();
      this.recording = null;

      if (!uri) {
        throw new Error('Recording URI not available');
      }

      // Save to permanent storage
      const fileName = `recording_${Date.now()}.m4a`;
      const savedUri = await StorageService.saveAudioFile(uri, fileName);

      return savedUri;
    } catch (error) {
      console.error('Error stopping recording:', error);
      throw new Error('Failed to stop recording');
    }
  }

  static async cancelRecording(): Promise<void> {
    try {
      if (this.recording) {
        await this.recording.stopAndUnloadAsync();
        const uri = this.recording.getURI();
        this.recording = null;

        // Delete temporary recording file
        if (uri) {
          try {
            await FileSystem.deleteAsync(uri, { idempotent: true });
          } catch (error) {
            console.warn('Error deleting temp recording:', error);
          }
        }
      }
    } catch (error) {
      console.error('Error canceling recording:', error);
    }
  }

  static async playAudio(uri: string): Promise<void> {
    try {
      // Stop any currently playing audio
      await this.stopAudio();

      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true }
      );

      this.sound = sound;

      // Clean up when playback finishes
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          this.stopAudio();
        }
      });
    } catch (error) {
      console.error('Error playing audio:', error);
      throw new Error('Failed to play audio');
    }
  }

  static async stopAudio(): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.unloadAsync();
        this.sound = null;
      }
    } catch (error) {
      console.error('Error stopping audio:', error);
    }
  }

  static async pauseAudio(): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.pauseAsync();
      }
    } catch (error) {
      console.error('Error pausing audio:', error);
    }
  }

  static async resumeAudio(): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.playAsync();
      }
    } catch (error) {
      console.error('Error resuming audio:', error);
    }
  }

  static isRecording(): boolean {
    return this.recording !== null;
  }

  static async getRecordingStatus(): Promise<{ isRecording: boolean; durationMillis?: number }> {
    if (!this.recording) {
      return { isRecording: false };
    }

    try {
      const status = await this.recording.getStatusAsync();
      if (status.isLoaded) {
        return {
          isRecording: status.isRecording || false,
          durationMillis: status.durationMillis,
        };
      }
    } catch (error) {
      console.error('Error getting recording status:', error);
    }

    return { isRecording: false };
  }
}
