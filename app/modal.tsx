import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TranscriptionResult } from '@/components/transcription/transcription-result';
import { Button } from '@/components/ui/button';
import { Loading } from '@/components/ui/loading';
import { useHistory } from '@/hooks/use-history';
import { AudioService } from '@/services/audio';
import { TranscriptionRecord } from '@/types/transcription';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

export default function ModalScreen() {
  const { recordId } = useLocalSearchParams<{ recordId: string }>();
  const { getRecord } = useHistory();
  const [record, setRecord] = useState<TranscriptionRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (recordId) {
      loadRecord();
    }
  }, [recordId]);

  const loadRecord = async () => {
    if (!recordId) return;
    try {
      setLoading(true);
      const data = await getRecord(recordId);
      setRecord(data);
    } catch (error) {
      console.error('Error loading record:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAudio = async () => {
    if (!record) return;
    try {
      await AudioService.playAudio(record.audioUri);
    } catch (error) {
      console.error('Error playing audio:', error);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <Loading message="Loading transcription..." />
      </ThemedView>
    );
  }

  if (!record) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.errorTitle}>
          Transcription not found
        </ThemedText>
        <Button
          title="Go Back"
          onPress={() => router.back()}
          variant="primary"
          icon="arrow-back"
          style={styles.button}
        />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ThemedView style={[styles.infoContainer, styles.firstInfoContainer]}>
          <ThemedText style={styles.infoLabel}>File Name:</ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.fileName} numberOfLines={2}>
            {record.audioFileName}
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.infoContainer}>
          <ThemedText style={styles.infoLabel}>Task:</ThemedText>
          <ThemedText type="defaultSemiBold">
            {record.params.task === 'transcribe' ? 'Transcribe' : 'Translate'}
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.infoContainer}>
          <ThemedText style={styles.infoLabel}>Language:</ThemedText>
          <ThemedText type="defaultSemiBold">{record.params.language}</ThemedText>
        </ThemedView>

        <ThemedView style={styles.infoContainer}>
          <ThemedText style={styles.infoLabel}>VAD Filter:</ThemedText>
          <ThemedText type="defaultSemiBold">
            {record.params.vadFilter ? 'Enabled' : 'Disabled'}
          </ThemedText>
        </ThemedView>

        <TranscriptionResult
          result={record.result}
          audioUri={record.audioUri}
          onPlayAudio={handlePlayAudio}
          showTitle={false}
          originalLanguageParam={record.params.language}
        />
        </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    marginBottom: 16,
    textAlign: 'center',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
    marginBottom: 8,
  },
  firstInfoContainer: {
    marginTop: 0,
    paddingTop: 12,
    paddingBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    opacity: 0.7,
    marginRight: 12,
    flexShrink: 0,
  },
  fileName: {
    flex: 1,
    flexWrap: 'wrap',
    textAlign: 'left',
  },
  button: {
    marginTop: 16,
  },
});
