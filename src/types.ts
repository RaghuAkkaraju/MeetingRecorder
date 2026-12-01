export interface Recording {
  id: string;
  name: string;
  date: string;
  duration: number; // seconds
  blob: Blob;
  url: string;
  notes: string;
  tags: string[];
  platform: 'zoom' | 'teams' | 'other';
  thumbnail?: string;
}

export type RecordingStatus = 'idle' | 'recording' | 'paused' | 'stopped';

export interface RecorderSettings {
  videoQuality: 'low' | 'medium' | 'high';
  includeSystemAudio: boolean;
  includeMicrophone: boolean;
  autoSave: boolean;
}
