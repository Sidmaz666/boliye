import { useState, useCallback } from 'react';
import { TranscriptionParams, TranscriptionResponse, TranscriptionRecord } from '@/types/transcription';
import { TranscriptionAPI } from '@/services/api';
import { StorageService } from '@/services/storage';

const DEFAULT_PARAMS: TranscriptionParams = {
  task: 'transcribe',
  language: 'auto',
  vadFilter: true,
  wordTimestamps: false,
  temperature: 0.0,
};

export function useTranscription() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TranscriptionResponse | null>(null);
  const [params, setParams] = useState<TranscriptionParams>(DEFAULT_PARAMS);

  const transcribe = useCallback(async (audioUri: string, transcriptionParams?: TranscriptionParams) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const finalParams = transcriptionParams || params;
      const response = await TranscriptionAPI.transcribe(audioUri, finalParams);
      
      setResult(response);
      
      // Save to storage
      const record: TranscriptionRecord = {
        id: Date.now().toString(),
        audioUri,
        audioFileName: audioUri.split('/').pop() || 'audio.wav',
        params: finalParams,
        result: response,
        createdAt: Date.now(),
        duration: response.duration,
      };

      await StorageService.saveTranscription(record);
      return { response, record };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Transcription failed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [params]);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setParams(DEFAULT_PARAMS);
  }, []);

  return {
    loading,
    error,
    result,
    params,
    setParams,
    transcribe,
    reset,
  };
}
