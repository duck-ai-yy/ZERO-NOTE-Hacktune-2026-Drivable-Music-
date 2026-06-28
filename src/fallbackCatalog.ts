/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Track, MoodInput, RecommendationResponse } from './types';

export const DRIVABLE_DEMO_TRACK: Track = {
  id: "drivable-demo-final",
  title: "Latin Sunrise",
  artist: "Drivable Music x LALAL.AI x Cyanite",
  album: "Hackatune 2026 Drivable Music Package",
  coverUrl: "",
  audioUrl: "/audio/latin-sunrise-full-mix.wav",
  duration: 36,
  energy: 0.82,
  valence: 0.72,
  relevance: 1.0,
  explanation: "Latin pop with a warm bass groove, bright brass accents, steady drum movement, and a sunny high-energy driving feel.",
  tags: ["Latin Pop", "Brass", "Warm Bass", "Driving"],
  color: "fuchsia",
  synthesis: {
    bpm: 109,
    key: "Demo Key",
    scale: "synthwave",
    synthType: "pad",
    drums: "synth",
    bassStyle: "pulse"
  },
  drivableDemo: {
    packageReady: true,
    pipelineId: "hackatune-2026-final-demo",
    bpm: 109,
    key: "Demo Key",
    layerPlan: [
      "Low Speed: music",
      "Low Accel: music + trumpet",
      "Mid Speed: music + bass",
      "Mid Accel: music + bass + trumpet",
      "High Speed: music + bass + drums",
      "High Accel: music + bass + drums + trumpet",
      "High Hard Accel: music + bass + drums + trumpet + percussion"
    ]
  }
};

export const ELECTRIC_DANCE_TRACK: Track = {
  id: "cyanite-electric-dance",
  title: "Electric Dance",
  artist: "Cyanite Library",
  album: "Cyanite Recommendation",
  coverUrl: "",
  audioUrl: "",
  duration: 148,
  energy: 0.86,
  valence: 0.68,
  relevance: 0.96,
  explanation: "Selected from Cyanite's music search as a high-energy electric dance reference track.",
  tags: ["Electric", "Dance", "Cyanite", "High Energy"],
  color: "indigo",
  synthesis: {
    bpm: 122,
    key: "D",
    scale: "synthwave",
    synthType: "pad",
    drums: "synth",
    bassStyle: "pulse"
  }
};

export const GROOVE_DRIVE_TRACK: Track = {
  id: "cyanite-groove-drive",
  title: "Groove Drive",
  artist: "Cyanite Library",
  album: "Cyanite Recommendation",
  coverUrl: "",
  audioUrl: "",
  duration: 156,
  energy: 0.78,
  valence: 0.74,
  relevance: 0.94,
  explanation: "Selected from the same Cyanite search as a groovy second driving recommendation.",
  tags: ["Groove", "Drive", "Cyanite", "Warm"],
  color: "teal",
  synthesis: {
    bpm: 112,
    key: "G",
    scale: "major",
    synthType: "guitar",
    drums: "synth",
    bassStyle: "walking"
  }
};

export const FALLBACK_CATALOG: Track[] = [
  DRIVABLE_DEMO_TRACK,
  ELECTRIC_DANCE_TRACK,
  GROOVE_DRIVE_TRACK,
  {
    id: "default-1",
    title: "Raindrops & Coffee",
    artist: "Lofi Solitude",
    album: "Rainy Cafe",
    coverUrl: "",
    duration: 154,
    energy: 0.3,
    valence: 0.4,
    relevance: 1.0,
    explanation: "Curated lofi selection",
    tags: ["Cozy", "Lofi", "Rainy", "Mellow"],
    color: "sky",
    synthesis: {
      bpm: 72,
      key: "C",
      scale: "pentatonic",
      synthType: "rhodes",
      drums: "lofi",
      bassStyle: "pulse"
    }
  },
  {
    id: "default-2",
    title: "Neon Horizon",
    artist: "Aether Grid",
    album: "Synthwave Dreams",
    coverUrl: "",
    duration: 182,
    energy: 0.75,
    valence: 0.65,
    relevance: 1.0,
    explanation: "Curated retro selection",
    tags: ["Synthwave", "Retro", "Energetic", "Drive"],
    color: "indigo",
    synthesis: {
      bpm: 110,
      key: "G#",
      scale: "synthwave",
      synthType: "pad",
      drums: "synth",
      bassStyle: "pulse"
    }
  },
  {
    id: "default-3",
    title: "Zen Garden",
    artist: "Shunyata",
    album: "Quiet Mind",
    coverUrl: "",
    duration: 210,
    energy: 0.15,
    valence: 0.5,
    relevance: 1.0,
    explanation: "Curated ambient selection",
    tags: ["Ambient", "Peaceful", "Calm", "Meditation"],
    color: "emerald",
    synthesis: {
      bpm: 60,
      key: "F",
      scale: "ambient",
      synthType: "sine",
      drums: "none",
      bassStyle: "drone"
    }
  },
  {
    id: "default-4",
    title: "Midnight Brew",
    artist: "Nocturnal Vibe",
    album: "Coffee & Keys",
    coverUrl: "",
    duration: 142,
    energy: 0.4,
    valence: 0.45,
    relevance: 1.0,
    explanation: "Curated warm selection",
    tags: ["Warm", "Lofi", "Chill", "Study"],
    color: "amber",
    synthesis: {
      bpm: 76,
      key: "Am",
      scale: "minor",
      synthType: "rhodes",
      drums: "lofi",
      bassStyle: "walking"
    }
  },
  {
    id: "default-5",
    title: "Starlight Sonata",
    artist: "Cosmic Ivory",
    album: "Neoclassical Void",
    coverUrl: "",
    duration: 196,
    energy: 0.2,
    valence: 0.3,
    relevance: 1.0,
    explanation: "Curated reflective selection",
    tags: ["Sad", "Reflective", "Piano", "Beautiful"],
    color: "slate",
    synthesis: {
      bpm: 65,
      key: "Dm",
      scale: "minor",
      synthType: "piano",
      drums: "none",
      bassStyle: "drone"
    }
  },
  {
    id: "default-6",
    title: "Summer Solstice",
    artist: "Acoustic Drift",
    album: "Golden Hour",
    coverUrl: "",
    duration: 165,
    energy: 0.6,
    valence: 0.8,
    relevance: 1.0,
    explanation: "Curated uplifting selection",
    tags: ["Happy", "Uplifting", "Warm", "Bright"],
    color: "orange",
    synthesis: {
      bpm: 96,
      key: "G",
      scale: "major",
      synthType: "guitar",
      drums: "ambient",
      bassStyle: "walking"
    }
  },
  {
    id: "default-7",
    title: "Cyberpunk Overdrive",
    artist: "Digital Rebel",
    album: "Subgrid Beats",
    coverUrl: "",
    duration: 148,
    energy: 0.85,
    valence: 0.35,
    relevance: 1.0,
    explanation: "Curated cyberpunk selection",
    tags: ["Intense", "Cyberpunk", "Dark", "Industrial"],
    color: "rose",
    synthesis: {
      bpm: 122,
      key: "D",
      scale: "synthwave",
      synthType: "pad",
      drums: "synth",
      bassStyle: "pulse"
    }
  },
  {
    id: "default-8",
    title: "Celestial Dust",
    artist: "Nebula Echo",
    album: "Deep Void",
    coverUrl: "",
    duration: 240,
    energy: 0.1,
    valence: 0.6,
    relevance: 1.0,
    explanation: "Curated space selection",
    tags: ["Ethereal", "Dreamy", "Floating", "Space"],
    color: "violet",
    synthesis: {
      bpm: 54,
      key: "Bb",
      scale: "ambient",
      synthType: "pad",
      drums: "none",
      bassStyle: "drone"
    }
  },
  {
    id: "default-9",
    title: "8-Bit Arcade",
    artist: "Pixel Pixie",
    album: "Retro Quest",
    coverUrl: "",
    duration: 135,
    energy: 0.7,
    valence: 0.75,
    relevance: 1.0,
    explanation: "Curated retro selection",
    tags: ["Playful", "Nostalgic", "Chiptune", "Gaming"],
    color: "lime",
    synthesis: {
      bpm: 120,
      key: "C",
      scale: "pentatonic",
      synthType: "chiptune",
      drums: "synth",
      bassStyle: "walking"
    }
  },
  {
    id: "default-10",
    title: "Autumn Whispers",
    artist: "Foliage Folk",
    album: "Woodland Wind",
    coverUrl: "",
    duration: 172,
    energy: 0.35,
    valence: 0.5,
    relevance: 1.0,
    explanation: "Curated acoustic selection",
    tags: ["Warm", "Melancholy", "Folk", "Acoustic"],
    color: "yellow",
    synthesis: {
      bpm: 82,
      key: "Em",
      scale: "minor",
      synthType: "piano",
      drums: "none",
      bassStyle: "drone"
    }
  }
];

export function generateLocalRecommendations(input: MoodInput): RecommendationResponse {
  const { mode, naturalPrompt, taste } = input;
  
  let energyVal = taste.energy;
  let valenceVal = taste.valence;

  // Simple prompt/seed adjustment
  if (mode === 'natural' && naturalPrompt) {
    const lower = naturalPrompt.toLowerCase();
    if (lower.includes('sad') || lower.includes('cry') || lower.includes('blue') || lower.includes('quiet') || lower.includes('slow')) {
      energyVal = Math.min(energyVal, 0.3);
      valenceVal = Math.min(valenceVal, 0.3);
    } else if (lower.includes('happy') || lower.includes('joy') || lower.includes('dance') || lower.includes('hype') || lower.includes('party')) {
      energyVal = Math.max(energyVal, 0.8);
      valenceVal = Math.max(valenceVal, 0.8);
    } else if (lower.includes('chill') || lower.includes('relax') || lower.includes('lofi') || lower.includes('cozy')) {
      energyVal = Math.min(energyVal, 0.4);
      valenceVal = Math.max(valenceVal, 0.5);
    } else if (lower.includes('dark') || lower.includes('cyber') || lower.includes('neon') || lower.includes('heavy') || lower.includes('metal')) {
      energyVal = Math.max(energyVal, 0.7);
      valenceVal = Math.min(valenceVal, 0.4);
    }
  }

  let moodDetected = "Cozy Calm";
  let explanation = "We've crafted a custom calming soundscape using local synth parameters to keep your aura bright.";
  let selectedCatalogIds: string[] = [];

  const isUpbeat = energyVal > 0.65;
  const isHappy = valenceVal > 0.65;

  if (isUpbeat && isHappy) {
    moodDetected = "Vibrant Spark";
    explanation = `Upbeat energetic tracks matching your sunny mood setting of ${(valenceVal * 100).toFixed(0)}% joy and ${(energyVal * 100).toFixed(0)}% power.`;
    selectedCatalogIds = ["default-6", "default-9", "default-2", "default-1"];
  } else if (isUpbeat && !isHappy) {
    moodDetected = "Dynamic Shift";
    explanation = `Intense synth layers matching your driving focus setting of ${(energyVal * 100).toFixed(0)}% momentum and ${(valenceVal * 100).toFixed(0)}% valence.`;
    selectedCatalogIds = ["default-7", "default-2", "default-9", "default-4"];
  } else if (!isUpbeat && !isHappy) {
    if (valenceVal < 0.35) {
      moodDetected = "Reflective Slate";
      explanation = `Soft contemplative melodies to support your quiet space, tuned to an intimate energy of ${(energyVal * 100).toFixed(0)}%.`;
      selectedCatalogIds = ["default-5", "default-1", "default-3", "default-10"];
    } else {
      moodDetected = "Mellow Lofi";
      explanation = `Relaxed warm tracks paired perfectly with your chill, low-pressure focus setting of ${(energyVal * 100).toFixed(0)}% energy.`;
      selectedCatalogIds = ["default-1", "default-4", "default-10", "default-3"];
    }
  } else {
    // !isUpbeat && isHappy
    if (energyVal < 0.35) {
      moodDetected = "Sandalwood Drift";
      explanation = `Gentle meditative tones matching your peaceful energy setting of ${(energyVal * 100).toFixed(0)}%.`;
      selectedCatalogIds = ["default-3", "default-5", "default-1", "default-4"];
    } else {
      moodDetected = "Balanced Canvas";
      explanation = `Moderately paced acoustic chords balancing energy (${(energyVal*100).toFixed(0)}%) and valence (${(valenceVal*100).toFixed(0)}%).`;
      selectedCatalogIds = ["default-1", "default-4", "default-3", "default-2"];
    }
  }

  // Map chosen catalog tracks
  const tracks = FALLBACK_CATALOG
    .filter(t => selectedCatalogIds.includes(t.id))
    .map((track, idx) => ({
      ...track,
      relevance: 0.95 - idx * 0.05,
      explanation: `Selected from the music catalog to pair with your synthesized ${moodDetected} landscape.`
    }));

  return {
    moodDetected,
    explanation,
    tracks: [DRIVABLE_DEMO_TRACK, ELECTRIC_DANCE_TRACK, GROOVE_DRIVE_TRACK, ...tracks].slice(0, 8)
  };
}
