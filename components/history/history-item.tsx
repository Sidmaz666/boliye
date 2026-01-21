import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { TranscriptionRecord } from '@/types/transcription';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

interface HistoryItemProps {
  record: TranscriptionRecord;
  onPlay: (uri: string) => void;
  onDelete: (id: string) => void;
  isSelected?: boolean;
  onLongPress?: () => void;
  onPress?: () => boolean | void;
}

export function HistoryItem({ record, onPlay, onDelete, isSelected = false, onLongPress, onPress }: HistoryItemProps) {
  const colorScheme = useColorScheme();
  const iconColor = Colors[colorScheme ?? 'light'].icon;
  const isDark = colorScheme === 'dark';

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDuration = (seconds?: number): string => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePress = () => {
    // If in selection mode, handle selection and prevent navigation
    if (onPress) {
      const handled = onPress();
      if (handled === true) {
        return; // Selection was handled, don't navigate
      }
    }
    // If not in selection mode, navigate to details
    router.push({
      pathname: '/modal',
      params: { recordId: record.id },
    });
  };

  const handleDelete = (e: any) => {
    e.stopPropagation();
    onDelete(record.id);
  };

  // Trim to one line - approximately 50-60 characters
  const previewText = record.result.text.length > 60 
    ? record.result.text.substring(0, 60).trim() + '...'
    : record.result.text;

  return (
    <TouchableOpacity 
      style={[
        styles.container, 
        { 
          borderColor: isSelected
            ? Colors[colorScheme ?? 'light'].tint
            : isDark
              ? 'rgba(255, 255, 255, 0.16)'
              : 'rgba(17, 24, 28, 0.08)',
          backgroundColor: isSelected
            ? (isDark ? 'rgba(10, 126, 164, 0.25)' : 'rgba(10, 126, 164, 0.06)')
            : Colors[colorScheme ?? 'light'].background,
        }
      ]}
      onPress={handlePress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          {isSelected && (
            <MaterialIcons 
              name="check-circle" 
              size={24} 
              color={Colors[colorScheme ?? 'light'].tint} 
              style={styles.checkIcon}
            />
          )}
          <View style={[styles.headerLeft, isSelected && styles.headerLeftWithCheck]}>
            <ThemedText type="defaultSemiBold" style={styles.title} numberOfLines={1}>
              {record.audioFileName}
            </ThemedText>
            <ThemedText style={styles.date}>{formatDate(record.createdAt)}</ThemedText>
          </View>
          {!isSelected && (
            <TouchableOpacity
              onPress={handleDelete}
              style={styles.deleteButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons name="delete" size={20} color="#dc3545" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <MaterialIcons name="language" size={16} color={iconColor} />
            <ThemedText style={styles.metaText}>{record.result.language.toUpperCase()}</ThemedText>
          </View>
          <View style={styles.metaItem}>
            <MaterialIcons name="timer" size={16} color={iconColor} />
            <ThemedText style={styles.metaText}>{formatDuration(record.duration || record.result.duration)}</ThemedText>
          </View>
          <View style={styles.metaItem}>
            <MaterialIcons name="description" size={16} color={iconColor} />
            <ThemedText style={styles.metaText}>
              {record.params.task === 'transcribe' ? 'Transcribe' : 'Translate'}
            </ThemedText>
          </View>
        </View>

        <ThemedText style={styles.previewText} numberOfLines={1}>
          {previewText}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 0.5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  headerLeft: {
    flex: 1,
    marginRight: 12,
    flexShrink: 1,
  },
  headerLeftWithCheck: {
    marginLeft: 8,
  },
  checkIcon: {
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    opacity: 0.7,
  },
  deleteButton: {
    padding: 4,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    opacity: 0.7,
  },
  previewText: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
  },
});
