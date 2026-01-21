import { useState, useEffect, useCallback } from 'react';
import { TranscriptionRecord } from '@/types/transcription';
import { StorageService } from '@/services/storage';

export function useHistory() {
  const [records, setRecords] = useState<TranscriptionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      const history = await StorageService.getAllTranscriptions();
      setRecords(history);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteRecord = useCallback(async (id: string) => {
    try {
      await StorageService.deleteTranscription(id);
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (error) {
      console.error('Error deleting record:', error);
      throw error;
    }
  }, []);

  const clearAll = useCallback(async () => {
    try {
      await StorageService.clearAll();
      setRecords([]);
    } catch (error) {
      console.error('Error clearing history:', error);
      throw error;
    }
  }, []);

  const getRecord = useCallback(async (id: string): Promise<TranscriptionRecord | null> => {
    try {
      return await StorageService.getTranscription(id);
    } catch (error) {
      console.error('Error getting record:', error);
      return null;
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return {
    records,
    loading,
    loadHistory,
    deleteRecord,
    clearAll,
    getRecord,
  };
}
