/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TrackSynthesis {
  bpm: number;
  key: string;
  scale: 'major' | 'minor' | 'pentatonic' | 'ambient' | 'synthwave';
  synthType: 'piano' | 'pad' | 'rhodes' | 'sine' | 'guitar' | 'chiptune';
  drums: 'lofi' | 'ambient' | 'synth' | 'none';
  bassStyle: 'pulse' | 'drone' | 'walking' | 'none';
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  duration: number; // in seconds
  energy: number; // 0 to 1
  valence: number; // 0 to 1
  relevance: number; // 0 to 1, how much it matches the prompt (0.5 to 1.0)
  explanation: string; // short sentence why it was recommended
  tags: string[];
  color: string; // Tailwind color name like "indigo", "rose", "emerald", "amber"
  audioUrl?: string;
  synthesis: TrackSynthesis;
  drivableDemo?: {
    packageReady: boolean;
    pipelineId: string;
    bpm: number;
    key: string;
    layerPlan: string[];
  };
  // Node physics coords
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  radius?: number;
}

export interface UserTaste {
  energy: number; // 0 to 1
  valence: number; // 0 to 1
  acousticness: number; // 0 to 1
  tempo: number; // 60 to 160 BPM
}

export interface MoodInput {
  mode: 'natural' | 'seed' | 'taste';
  naturalPrompt: string;
  seedTrackIds: string[];
  taste: UserTaste;
}

export interface RecommendationResponse {
  moodDetected: string;
  explanation: string;
  tracks: Track[];
}

export interface DemoPipelineStep {
  id: string;
  label: string;
  status: 'queued' | 'running' | 'done' | 'warning' | 'error';
  detail: string;
}

export interface DemoPipelineJob {
  id: string;
  status: 'queued' | 'cyanite_analyzing' | 'lalal_separating' | 'mapping_layers' | 'packaging' | 'done' | 'error';
  progress: number;
  message: string;
  downloadUrl: string | null;
  metadata: {
    title: string;
    artist: string;
    bpm: number;
    key: string;
    durationSeconds: number;
  };
  steps: DemoPipelineStep[];
  error?: string;
}
