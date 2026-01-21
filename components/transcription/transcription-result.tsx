import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TranscriptionResponse } from '@/types/transcription';
import { Button } from '@/components/ui/button';
import { AudioService } from '@/services/audio';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface TranscriptionResultProps {
  result: TranscriptionResponse;
  audioUri?: string;
  onPlayAudio?: () => void;
  showTitle?: boolean;
  originalLanguageParam?: string;
}

export function TranscriptionResult({ result, audioUri, onPlayAudio, showTitle = true, originalLanguageParam }: TranscriptionResultProps) {
  const [expandedSegments, setExpandedSegments] = useState<Set<number>>(new Set());
  const colorScheme = useColorScheme();
  const tintColor = useThemeColor({}, 'tint');

  const toggleSegment = (id: number) => {
    const newExpanded = new Set(expandedSegments);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedSegments(newExpanded);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <ThemedView style={styles.container}>
      {showTitle && (
        <ThemedText type="subtitle" style={styles.title}>
          Transcription Result
        </ThemedText>
      )}

      <View style={styles.metaContainer}>
        <ThemedText style={styles.metaText}>
          {originalLanguageParam === 'auto' ? 'Detected Language: ' : 'Language: '}
          <ThemedText type="defaultSemiBold">{result.language.toUpperCase()}</ThemedText>
        </ThemedText>
        <ThemedText style={styles.metaText}>
          Duration: <ThemedText type="defaultSemiBold">{formatTime(result.duration)}</ThemedText>
        </ThemedText>
      </View>

      {audioUri && onPlayAudio && (
        <Button
          title="Play Audio"
          onPress={onPlayAudio}
          variant="secondary"
          icon="play-arrow"
          style={styles.playButton}
        />
      )}

      <ScrollView style={styles.textContainer}>
        <ThemedText style={styles.fullText}>{result.text}</ThemedText>
      </ScrollView>

      {result.segments.length > 0 && (
        <View style={styles.segmentsContainer}>
          <ThemedText type="subtitle" style={styles.segmentsTitle}>
            Segments ({result.segments.length})
          </ThemedText>
          {result.segments.map((segment) => {
            const isExpanded = expandedSegments.has(segment.id);
            return (
              <TouchableOpacity
                key={segment.id}
                style={[
                  styles.segment,
                  { borderColor: Colors[colorScheme ?? 'light'].icon },
                ]}
                onPress={() => toggleSegment(segment.id)}
              >
                <View style={styles.segmentHeader}>
                  <ThemedText style={styles.segmentTime}>
                    {formatTime(segment.start)} - {formatTime(segment.end)}
                  </ThemedText>
                  <ThemedText style={[styles.expandIcon, { color: tintColor }]}>
                    {isExpanded ? '▲' : '▼'}
                  </ThemedText>
                </View>
                <ThemedText style={styles.segmentText} numberOfLines={isExpanded ? undefined : 2}>
                  {segment.text}
                </ThemedText>
                {isExpanded && (
                  <View style={styles.segmentDetails}>
                    {segment.avgLogprob !== undefined && (
                      <ThemedText style={styles.detailText}>
                        Avg Logprob: {segment.avgLogprob.toFixed(4)}
                      </ThemedText>
                    )}
                    {segment.compressionRatio !== undefined && (
                      <ThemedText style={styles.detailText}>
                        Compression Ratio: {segment.compressionRatio.toFixed(2)}
                      </ThemedText>
                    )}
                    {segment.noSpeechProb !== undefined && (
                      <ThemedText style={styles.detailText}>
                        No Speech Prob: {(segment.noSpeechProb * 100).toFixed(1)}%
                      </ThemedText>
                    )}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 0,
    borderRadius: 16,
    marginBottom: 16,
    marginTop: 0,
    backgroundColor: 'rgba(128, 128, 128, 0.05)',
  },
  title: {
    marginBottom: 12,
    fontSize: 18,
    fontWeight: 'bold',
  },
  metaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
  metaText: {
    fontSize: 14,
  },
  playButton: {
    marginBottom: 16,
  },
  textContainer: {
    maxHeight: 200,
    marginBottom: 16,
    padding: 12,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
    borderRadius: 8,
  },
  fullText: {
    fontSize: 16,
    lineHeight: 24,
  },
  segmentsContainer: {
    marginTop: 8,
  },
  segmentsTitle: {
    marginBottom: 12,
    fontSize: 16,
    fontWeight: '600',
  },
  segment: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  segmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  segmentTime: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.7,
  },
  expandIcon: {
    fontSize: 12,
  },
  segmentText: {
    fontSize: 14,
    lineHeight: 20,
  },
  segmentDetails: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  detailText: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 4,
  },
});
