import React, { useEffect } from 'react';
import { StyleSheet, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/themed-view';
import { HistoryList } from '@/components/history/history-list';
import { Loading } from '@/components/ui/loading';
import { useHistory } from '@/hooks/use-history';
import { AudioService } from '@/services/audio';
import { useFocusEffect } from 'expo-router';

export default function HistoryScreen() {
  const { records, loading, loadHistory, deleteRecord, clearAll } = useHistory();
  const [refreshing, setRefreshing] = React.useState(false);

  // Reload history when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  }, [loadHistory]);

  const handlePlay = async (uri: string) => {
    try {
      await AudioService.playAudio(uri);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to play audio';
      Alert.alert('Error', message);
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert(
      'Delete Transcription',
      'Are you sure you want to delete this transcription?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteRecord(id);
            } catch (err) {
              Alert.alert('Error', 'Failed to delete transcription');
            }
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All History',
      'Are you sure you want to delete all transcriptions? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAll();
            } catch (err) {
              Alert.alert('Error', 'Failed to clear history');
            }
          },
        },
      ]
    );
  };

  if (loading && records.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ThemedView style={styles.container}>
          <Loading message="Loading history..." />
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ThemedView style={styles.container}>
        <HistoryList
          records={records}
          onPlay={handlePlay}
          onDelete={handleDelete}
          onClearAll={records.length > 0 ? handleClearAll : undefined}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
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
});
