import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Dropdown } from '@/components/ui/dropdown';
import { SUPPORTED_LANGUAGES } from '@/constants/languages';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { TranscriptionParams, TranscriptionTask } from '@/types/transcription';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useState } from 'react';
import { StyleSheet, Switch, TextInput, TouchableOpacity, View } from 'react-native';

interface TranscriptionFormProps {
  params: TranscriptionParams;
  onParamsChange: (params: TranscriptionParams) => void;
}

export function TranscriptionForm({ params, onParamsChange }: TranscriptionFormProps) {
  const colorScheme = useColorScheme();
  const textColor = useThemeColor({}, 'text');
  const backgroundColor = useThemeColor({}, 'background');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const taskOptions = [
    { label: 'Transcribe', value: 'transcribe' as TranscriptionTask },
    { label: 'Translate to English', value: 'translate' as TranscriptionTask },
  ];

  const languageOptions = SUPPORTED_LANGUAGES.map(lang => ({
    label: lang.name,
    value: lang.code,
  }));

  const updateParam = <K extends keyof TranscriptionParams>(
    key: K,
    value: TranscriptionParams[K]
  ) => {
    onParamsChange({ ...params, [key]: value });
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        Transcription Settings
      </ThemedText>

      <Dropdown
        label="Task"
        options={taskOptions}
        value={params.task}
        onValueChange={(value) => updateParam('task', value)}
      />

      <Dropdown
        label="Language"
        options={languageOptions}
        value={params.language}
        onValueChange={(value) => updateParam('language', value)}
      />

      <TouchableOpacity
        style={styles.advancedHeader}
        activeOpacity={0.7}
        onPress={() => setShowAdvanced(!showAdvanced)}
      >
        <ThemedText type="defaultSemiBold" style={styles.advancedTitle}>
          Advanced Settings
        </ThemedText>
        <MaterialIcons
          name={showAdvanced ? 'expand-less' : 'expand-more'}
          size={24}
          color={Colors[colorScheme ?? 'light'].icon}
        />
      </TouchableOpacity>

      {showAdvanced && (
        <View style={styles.advancedContent}>
          <View style={styles.switchRow}>
            <ThemedText style={styles.switchLabel}>Voice Activity Detection (VAD)</ThemedText>
            <Switch
              value={params.vadFilter}
              onValueChange={(value) => updateParam('vadFilter', value)}
              trackColor={{
                false: Colors[colorScheme ?? 'light'].icon,
                true: Colors[colorScheme ?? 'light'].tint,
              }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.switchRow}>
            <ThemedText style={styles.switchLabel}>Word Timestamps</ThemedText>
            <Switch
              value={params.wordTimestamps}
              onValueChange={(value) => updateParam('wordTimestamps', value)}
              trackColor={{
                false: Colors[colorScheme ?? 'light'].icon,
                true: Colors[colorScheme ?? 'light'].tint,
              }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.inputContainer}>
            <ThemedText style={styles.inputLabel}>
              Temperature ({params.temperature.toFixed(1)})
            </ThemedText>
            <View style={styles.sliderTrack}>
              <View
                style={[
                  styles.sliderFill,
                  {
                    width: `${params.temperature * 100}%`,
                    backgroundColor: Colors[colorScheme ?? 'light'].tint,
                  },
                ]}
              />
              <View style={styles.sliderLabels}>
                <ThemedText style={styles.sliderLabelText}>0.0</ThemedText>
                <ThemedText style={styles.sliderLabelText}>1.0</ThemedText>
              </View>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <ThemedText style={styles.inputLabel}>Initial Prompt (Optional)</ThemedText>
            <TextInput
              style={[
                styles.textArea,
                { color: textColor, backgroundColor, borderColor: Colors[colorScheme ?? 'light'].icon },
              ]}
              value={params.initialPrompt || ''}
              onChangeText={(text) => updateParam('initialPrompt', text || undefined)}
              placeholder="Enter text to guide the model..."
              placeholderTextColor={colorScheme === 'dark' ? 'rgba(236, 237, 238, 0.5)' : 'rgba(17, 24, 28, 0.4)'}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    backgroundColor: 'rgba(128, 128, 128, 0.05)',
  },
  sectionTitle: {
    marginBottom: 16,
    fontSize: 18,
    fontWeight: 'bold',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 8,
  },
  switchLabel: {
    fontSize: 16,
    flex: 1,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 52,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 100,
  },
  sliderTrack: {
    marginTop: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(128, 128, 128, 0.3)',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  sliderFill: {
    height: '100%',
    borderRadius: 4,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  sliderLabelText: {
    fontSize: 12,
    opacity: 0.7,
  },
  advancedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  advancedTitle: {
    fontSize: 16,
  },
  advancedContent: {
    marginTop: 4,
  },
});
