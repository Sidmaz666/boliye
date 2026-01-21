import React, { useState } from 'react';
import { FlatList, StyleSheet, View, Text, RefreshControl } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { TranscriptionRecord } from '@/types/transcription';
import { HistoryItem } from './history-item';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { useThemeColor } from '@/hooks/use-theme-color';

interface HistoryListProps {
  records: TranscriptionRecord[];
  onPlay: (uri: string) => void;
  onDelete: (id: string) => void;
  onClearAll?: () => void;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export function HistoryList({ records, onPlay, onDelete, onClearAll, refreshing = false, onRefresh }: HistoryListProps) {
  const iconColor = useThemeColor({}, 'icon');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const handleLongPress = (id: string) => {
    setIsSelectionMode(true);
    setSelectedIds(new Set([id]));
  };

  const handleItemPress = (id: string) => {
    if (isSelectionMode) {
      const newSelected = new Set(selectedIds);
      if (newSelected.has(id)) {
        newSelected.delete(id);
      } else {
        newSelected.add(id);
      }
      setSelectedIds(newSelected);
      if (newSelected.size === 0) {
        setIsSelectionMode(false);
      }
      // Return true to indicate selection was handled
      return true;
    }
    // Return false to allow navigation
    return false;
  };

  const handleClearSelected = () => {
    if (onClearAll && selectedIds.size > 0) {
      // Delete selected items
      selectedIds.forEach(id => {
        onDelete(id);
      });
      setSelectedIds(new Set());
      setIsSelectionMode(false);
    }
  };

  const handleCancelSelection = () => {
    setSelectedIds(new Set());
    setIsSelectionMode(false);
  };

  if (records.length === 0) {
    return (
      <ThemedView style={styles.emptyContainer}>
        <View style={styles.emptyContent}>
          <MaterialIcons name="history" size={64} color={iconColor} style={styles.emptyIcon} />
          <ThemedText style={styles.emptyText}>No transcription history</ThemedText>
          <ThemedText style={styles.emptySubtext}>
            Start by recording or uploading an audio file
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <View style={styles.container}>
      {isSelectionMode && selectedIds.size > 0 && (
        <View style={styles.selectionHeader}>
          <ThemedText type="subtitle" style={styles.selectionText}>
            {selectedIds.size} {selectedIds.size === 1 ? 'item' : 'items'} selected
          </ThemedText>
          <View style={styles.selectionActions}>
            <Button
              title="Cancel"
              onPress={handleCancelSelection}
              variant="secondary"
              icon="close"
              style={styles.selectionButton}
            />
            <Button
              title="Delete"
              onPress={handleClearSelected}
              variant="danger"
              icon="delete"
              style={styles.selectionButton}
            />
          </View>
        </View>
      )}
      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <HistoryItem
            record={item}
            onPlay={onPlay}
            onDelete={onDelete}
            isSelected={isSelectionMode && selectedIds.has(item.id)}
            onLongPress={() => handleLongPress(item.id)}
            onPress={() => handleItemPress(item.id)}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  selectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(128, 128, 128, 0.05)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
  selectionText: {
    fontSize: 16,
  },
  selectionActions: {
    flexDirection: 'row',
    gap: 8,
  },
  selectionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 36,
  },
  listContent: {
    padding: 16,
    paddingTop: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    marginBottom: 24,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'center',
  },
});
