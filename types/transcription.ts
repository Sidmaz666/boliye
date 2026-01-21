export type TranscriptionTask = 'transcribe' | 'translate';

export type TranscriptionLanguage = 
  | 'auto' 
  | 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'ru' | 'ja' | 'ko' | 'zh' 
  | 'ar' | 'hi' | 'tr' | 'pl' | 'nl' | 'sv' | 'da' | 'no' | 'fi' | 'cs'
  | 'hu' | 'ro' | 'el' | 'th' | 'vi' | 'id' | 'uk' | 'he' | 'ca' | 'bg';

export interface TranscriptionParams {
  task: TranscriptionTask;
  language: TranscriptionLanguage;
  vadFilter: boolean;
  wordTimestamps: boolean;
  temperature: number;
  initialPrompt?: string;
}

export interface TranscriptionSegment {
  id: number;
  seek: number;
  start: number;
  end: number;
  text: string;
  tokens: number[];
  temperature: number;
  avgLogprob: number;
  compressionRatio: number;
  noSpeechProb: number;
}

export interface TranscriptionResponse {
  text: string;
  language: string;
  segments: TranscriptionSegment[];
  duration: number;
}

export interface TranscriptionRecord {
  id: string;
  audioUri: string;
  audioFileName: string;
  params: TranscriptionParams;
  result: TranscriptionResponse;
  createdAt: number;
  duration?: number;
}
