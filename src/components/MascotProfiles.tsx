/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Track } from '../types';

export interface MascotProfile {
  id: string;
  name: string;
  subName: string;
  color: string;
  bgColor: string;     // Pastel background card
  accentColor: string; // Vibrant tailwind color
  textColor: string;   // For clean contrasting text
  description: string;
  genres: string[];
  smileType: 'smile' | 'wide' | 'chill' | 'surprised' | 'cute' | 'cool' | 'wink' | 'cat';
  sunglassesType: 'round' | 'star' | 'pixel' | 'square' | 'cool' | 'none';
  accessory: 'note' | 'wave' | 'spark' | 'retro' | 'leaf' | 'binary' | 'tear' | 'pixelSpark';
  skinColor: string;
  sweaterColor: string;
  headphonesColor: string;
  // Matching targets
  targetEnergy: number;
  targetValence: number;
  targetBpm: number;
  targetSynthType: string;
  targetScale: string;
  targetTag: string;
}

export const MASCOT_PROFILES: MascotProfile[] = [
  {
    id: 'emerald-lofi',
    name: "Lofi Dreamer",
    subName: "EMERALD RETREAT",
    color: "emerald",
    bgColor: "bg-emerald-50",
    accentColor: "border-emerald-500/20 text-emerald-600 bg-emerald-500/10",
    textColor: "text-emerald-900",
    description: "Your safe haven of rainy beats, dusty vinyl crackles, and warm Rhodes. Best for writing, relaxing, and late night coffee sessions.",
    genres: ["Lofi Hip Hop", "Bedroom Pop", "Ambient Beats"],
    smileType: "smile",
    sunglassesType: "round",
    accessory: "note",
    skinColor: "#f0fdf4",
    sweaterColor: "#10b981",
    headphonesColor: "#047857",
    targetEnergy: 0.35,
    targetValence: 0.50,
    targetBpm: 75,
    targetSynthType: "rhodes",
    targetScale: "ambient",
    targetTag: "lofi"
  },
  {
    id: 'indigo-synthwave',
    name: "Neon Synthwaver",
    subName: "INDIGO METROPOLIS",
    color: "indigo",
    bgColor: "bg-indigo-50",
    accentColor: "border-indigo-500/20 text-indigo-600 bg-indigo-500/10",
    textColor: "text-indigo-900",
    description: "Cruising along neon skylines to fast rhythmic bass pulses and sweeping sawtooth pads. Hooked on retrofuturism and high-pass filters.",
    genres: ["Synthwave", "Outrun", "Cyberpop"],
    smileType: "cool",
    sunglassesType: "pixel",
    accessory: "retro",
    skinColor: "#e0e7ff",
    sweaterColor: "#6366f1",
    headphonesColor: "#4338ca",
    targetEnergy: 0.75,
    targetValence: 0.65,
    targetBpm: 110,
    targetSynthType: "pad",
    targetScale: "synthwave",
    targetTag: "synthwave"
  },
  {
    id: 'sky-ambient',
    name: "Zen Ambientist",
    subName: "SKY DRIFT",
    color: "sky",
    bgColor: "bg-sky-50",
    accentColor: "border-sky-500/20 text-sky-600 bg-sky-500/10",
    textColor: "text-sky-900",
    description: "Floating weightlessly in deep sonic cushions. Peaceful, formless drone wave oscillators set at ultra-low tempos to restore the spirit.",
    genres: ["Drone Ambient", "Cosmic Space", "Tibetan Pads"],
    smileType: "chill",
    sunglassesType: "none",
    accessory: "wave",
    skinColor: "#f0f9ff",
    sweaterColor: "#0ea5e9",
    headphonesColor: "#0369a1",
    targetEnergy: 0.15,
    targetValence: 0.40,
    targetBpm: 60,
    targetSynthType: "sine",
    targetScale: "ambient",
    targetTag: "ambient"
  },
  {
    id: 'amber-jazzhop',
    name: "Jazz-Hop Connoisseur",
    subName: "AMBER TAPESTRY",
    color: "amber",
    bgColor: "bg-amber-50",
    accentColor: "border-amber-500/20 text-amber-600 bg-amber-500/10",
    textColor: "text-amber-950",
    description: "In search of sun-kissed vintage keys, complex syncopated drum grooves, and walking acoustic basslines. Sophisticated yet deeply cozy.",
    genres: ["Jazz Hop", "Vintage Keys", "Cozy Soul"],
    smileType: "wide",
    sunglassesType: "square",
    accessory: "spark",
    skinColor: "#fef3c7",
    sweaterColor: "#f59e0b",
    headphonesColor: "#b45309",
    targetEnergy: 0.50,
    targetValence: 0.70,
    targetBpm: 85,
    targetSynthType: "rhodes",
    targetScale: "pentatonic",
    targetTag: "chill"
  },
  {
    id: 'lime-acoustic',
    name: "Acoustic Explorer",
    subName: "LIME WOODLAND",
    color: "lime",
    bgColor: "bg-lime-50",
    accentColor: "border-lime-500/20 text-lime-600 bg-lime-500/10",
    textColor: "text-lime-950",
    description: "Inspired by crisp mountain air, dry leaves, and organic guitar fingerpicking. Bright pentatonic vibes paired with simple rustic pacing.",
    genres: ["Indie Folk", "Acoustic Chill", "Warm Woods"],
    smileType: "cute",
    sunglassesType: "round",
    accessory: "leaf",
    skinColor: "#f7fee7",
    sweaterColor: "#84cc16",
    headphonesColor: "#4d7c0f",
    targetEnergy: 0.45,
    targetValence: 0.80,
    targetBpm: 80,
    targetSynthType: "guitar",
    targetScale: "pentatonic",
    targetTag: "nature"
  },
  {
    id: 'slate-industrial',
    name: "Cyber Architect",
    subName: "SLATE STRUCT",
    color: "slate",
    bgColor: "bg-slate-100",
    accentColor: "border-slate-500/20 text-slate-600 bg-slate-500/10",
    textColor: "text-slate-900",
    description: "Fascinated by heavy mechanic hums, geometric synthesizer patterns, and dense glitch focus loops. Ideal for compiling lines of code.",
    genres: ["Industrial Focus", "Glitch Ambient", "Acoustic Terminal"],
    smileType: "cat",
    sunglassesType: "cool",
    accessory: "binary",
    skinColor: "#f1f5f9",
    sweaterColor: "#475569",
    headphonesColor: "#334155",
    targetEnergy: 0.70,
    targetValence: 0.30,
    targetBpm: 95,
    targetSynthType: "piano",
    targetScale: "minor",
    targetTag: "industrial"
  },
  {
    id: 'rose-melancholy',
    name: "Melancholy Poet",
    subName: "ROSE SHADOW",
    color: "rose",
    bgColor: "bg-rose-50",
    accentColor: "border-rose-500/20 text-rose-600 bg-rose-500/10",
    textColor: "text-rose-900",
    description: "Finding healing in slow minor keys and cinematic piano. An emotional landscape built for introspection, memory, and quiet rains.",
    genres: ["Modern Classical", "Sad Lofi", "Reflective Solo"],
    smileType: "wink",
    sunglassesType: "none",
    accessory: "tear",
    skinColor: "#ffe4e6",
    sweaterColor: "#f43f5e",
    headphonesColor: "#be123c",
    targetEnergy: 0.28,
    targetValence: 0.20,
    targetBpm: 65,
    targetSynthType: "piano",
    targetScale: "minor",
    targetTag: "melancholy"
  },
  {
    id: 'fuchsia-latinpop',
    name: "Latin Pop Star",
    subName: "FUCHSIA FUEGO",
    color: "fuchsia",
    bgColor: "bg-fuchsia-50",
    accentColor: "border-fuchsia-500/20 text-fuchsia-600 bg-fuchsia-500/10",
    textColor: "text-fuchsia-900",
    description: "Dancing to the infectious rhythms of syncopated percussion, passionate acoustic guitars, and bright sun-kissed melodies. Bubbling with romantic energy and pure tropical passion.",
    genres: ["Latin Pop", "Reggaeton", "Acoustic Pop"],
    smileType: "wink",
    sunglassesType: "cool",
    accessory: "spark",
    skinColor: "#fff1f2",
    sweaterColor: "#ec4899",
    headphonesColor: "#db2777",
    targetEnergy: 0.82,
    targetValence: 0.88,
    targetBpm: 112,
    targetSynthType: "guitar",
    targetScale: "major",
    targetTag: "happy"
  }
];

export function MascotSvg({
  profileId,
  sizeClass = "w-36 h-36 md:w-40 md:h-40"
}: {
  profileId: string;
  sizeClass?: string;
}) {
  const isFeatureless = profileId === 'featureless-grey' || profileId === 'grey';
  
  let skinColor = "#f4f4f5"; // zinc-100
  let sweaterColor = "#e4e4e7"; // zinc-200
  let headphonesColor = "#a1a1aa"; // zinc-400
  let smileType = "neutral";
  let sunglassesType = "none";
  let accessory = "none";

  if (!isFeatureless) {
    const profile = MASCOT_PROFILES.find(p => p.id === profileId) || MASCOT_PROFILES[0];
    skinColor = profile.skinColor;
    sweaterColor = profile.sweaterColor;
    headphonesColor = profile.headphonesColor;
    smileType = profile.smileType;
    sunglassesType = profile.sunglassesType;
    accessory = profile.accessory;
  }

  return (
    <div className={`flex justify-center items-center ${sizeClass}`} id={`mascot-svg-${profileId}`}>
      <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="filter drop-shadow-sm select-none">
        
        {/* Ambient background aura glow */}
        <circle cx="50" cy="54" r="34" fill={skinColor} opacity={isFeatureless ? "0.15" : "0.35"} />

        {/* Headphone Band */}
        <path d="M 22 55 A 28 28 0 0 1 78 55" stroke={headphonesColor} strokeWidth="5" strokeLinecap="round" />
        
        {/* Sweater / Shoulders */}
        <path d="M 28 85 C 28 72, 72 72, 72 85" stroke={isFeatureless ? "#71717a" : "#000000"} strokeWidth={isFeatureless ? "2.5" : "3.5"} fill={sweaterColor} />
        <path d="M 38 85 L 38 94 M 62 85 L 62 94" stroke={isFeatureless ? "#71717a" : "#000000"} strokeWidth={isFeatureless ? "1.8" : "2.5"} />
        
        {/* Head */}
        <circle cx="50" cy="54" r="22" fill={skinColor} stroke={isFeatureless ? "#71717a" : "#000000"} strokeWidth={isFeatureless ? "3" : "4"} />
        
        {/* Sunglasses Styles */}
        {!isFeatureless && sunglassesType === 'round' && (
          <>
            <circle cx="39" cy="50" r="6" fill="#000000" />
            <circle cx="61" cy="50" r="6" fill="#000000" />
            <line x1="45" y1="50" x2="55" y2="50" stroke="#000000" strokeWidth="3.5" />
            {/* Gloss reflection lines */}
            <circle cx="37" cy="48" r="1.5" fill="#ffffff" />
            <circle cx="59" cy="48" r="1.5" fill="#ffffff" />
          </>
        )}

        {!isFeatureless && sunglassesType === 'pixel' && (
          <>
            {/* Pixel Block Sunglasses */}
            <rect x="30" y="45" width="16" height="9" fill="#000000" />
            <rect x="54" y="45" width="16" height="9" fill="#000000" />
            <rect x="46" y="47" width="8" height="4" fill="#000000" />
            {/* Pixel Reflection */}
            <rect x="32" y="47" width="4" height="4" fill="#ffffff" />
            <rect x="56" y="47" width="4" height="4" fill="#ffffff" />
          </>
        )}

        {!isFeatureless && sunglassesType === 'square' && (
          <>
            <rect x="32" y="44" width="12" height="11" rx="2" fill="#000000" />
            <rect x="56" y="44" width="12" height="11" rx="2" fill="#000000" />
            <line x1="44" y1="49" x2="56" y2="49" stroke="#000000" strokeWidth="3" />
            <rect x="34" y="46" width="3" height="3" fill="#ffffff" />
            <rect x="58" y="46" width="3" height="3" fill="#ffffff" />
          </>
        )}

        {!isFeatureless && sunglassesType === 'cool' && (
          <>
            {/* Sleek rectangular visors */}
            <path d="M 28 46 L 47 47 L 47 53 L 32 52 Z" fill="#000000" />
            <path d="M 72 46 L 53 47 L 53 53 L 68 52 Z" fill="#000000" />
            <line x1="47" y1="48" x2="53" y2="48" stroke="#000000" strokeWidth="3" />
            <circle cx="33" cy="49" r="1" fill="#ffffff" />
            <circle cx="67" cy="49" r="1" fill="#ffffff" />
          </>
        )}

        {!isFeatureless && sunglassesType === 'star' && (
          <>
            {/* Star Sunglasses */}
            <path d="M 39 42 L 41 47 L 46 47 L 42 50 L 44 55 L 39 52 L 34 55 L 36 50 L 32 47 L 37 47 Z" fill="#000000" />
            <path d="M 61 42 L 63 47 L 68 47 L 64 50 L 66 55 L 61 52 L 56 55 L 58 50 L 54 47 L 59 47 Z" fill="#000000" />
            <line x1="44" y1="48" x2="56" y2="48" stroke="#000000" strokeWidth="3" />
            {/* Little white star glosses */}
            <circle cx="39" cy="48" r="1.5" fill="#ffffff" />
            <circle cx="61" cy="48" r="1.5" fill="#ffffff" />
          </>
        )}

        {(isFeatureless || sunglassesType === 'none') && (
          <>
            {isFeatureless ? (
              <>
                <circle cx="39" cy="50" r="1.5" fill="#a1a1aa" />
                <circle cx="61" cy="50" r="1.5" fill="#a1a1aa" />
              </>
            ) : smileType === 'chill' ? (
              <>
                {/* Curved closed peaceful sleeping eyes */}
                <path d="M 34 50 Q 39 54 44 50" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 56 50 Q 61 54 66 50" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
              </>
            ) : smileType === 'wink' ? (
              <>
                {/* One wink eye, one calm open eye */}
                <path d="M 34 52 Q 39 48 44 52" stroke="#000000" strokeWidth="3" strokeLinecap="round" />
                <circle cx="61" cy="50" r="3.5" fill="#000000" />
              </>
            ) : (
              <>
                <circle cx="39" cy="50" r="3" fill="#000000" />
                <circle cx="61" cy="50" r="3" fill="#000000" />
              </>
            )}
          </>
        )}

        {/* Smile Styles */}
        {isFeatureless ? (
          <path d="M 45 63 Q 50 64 55 63" stroke="#a1a1aa" strokeWidth="2" strokeLinecap="round" />
        ) : smileType === 'smile' ? (
          <path d="M 44 63 Q 50 67.5 56 63" stroke="#000000" strokeWidth="3" strokeLinecap="round" />
        ) : smileType === 'wide' ? (
          <path d="M 42 61 Q 50 71 58 61 Z" fill="#000000" />
        ) : smileType === 'chill' ? (
          <path d="M 45 63 Q 50 65 55 63" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
        ) : smileType === 'cute' ? (
          <path d="M 44 61 Q 47 64 50 61 Q 53 64 56 61" stroke="#000000" strokeWidth="3" strokeLinecap="round" fill="none" />
        ) : smileType === 'cool' ? (
          <line x1="43" y1="63" x2="57" y2="63" stroke="#000000" strokeWidth="3" strokeLinecap="round" />
        ) : smileType === 'cat' ? (
          <path d="M 43 62 Q 46.5 64 50 62 Q 53.5 64 57 62" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
        ) : smileType === 'wink' ? (
          <path d="M 44 62 Q 50 67 56 62" stroke="#000000" strokeWidth="3" strokeLinecap="round" />
        ) : smileType === 'surprised' ? (
          <circle cx="50" cy="63" r="3" fill="#000000" />
        ) : null}

        {/* Cute blush line markings */}
        {!isFeatureless && (
          <>
            <line x1="28" y1="58" x2="31" y2="58" stroke="#000000" strokeWidth="2" opacity="0.6" />
            <line x1="69" y1="58" x2="72" y2="58" stroke="#000000" strokeWidth="2" opacity="0.6" />
          </>
        )}

        {/* Ear Cups */}
        <rect x="15" y="44" width="8" height="19" rx="4" fill={headphonesColor} stroke={isFeatureless ? "#71717a" : "#000000"} strokeWidth={isFeatureless ? "2.5" : "3"} />
        <rect x="77" y="44" width="8" height="19" rx="4" fill={headphonesColor} stroke={isFeatureless ? "#71717a" : "#000000"} strokeWidth={isFeatureless ? "2.5" : "3"} />
        
        {/* Floating Accessories based on theme */}
        {!isFeatureless && accessory === 'note' && (
          <>
            {/* Music note */}
            <path d="M 12 30 Q 14 22 17 26" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="30" r="3" fill="#000000" />
            <path d="M 88 34 Q 86 29 82 32" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
            <circle cx="82" cy="32" r="2.5" fill="#000000" />
          </>
        )}

        {!isFeatureless && accessory === 'retro' && (
          <>
            {/* Sharp electronic lightning/star sparks */}
            <path d="M 10 28 L 15 26 L 12 33 L 17 31" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
            <path d="M 88 28 L 84 31 L 89 33" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {!isFeatureless && accessory === 'wave' && (
          <>
            {/* Fluid audio wave lines */}
            <path d="M 8 32 Q 13 26 18 32" stroke="#000000" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M 82 30 Q 86 35 90 30" stroke="#000000" strokeWidth="2" strokeLinecap="round" fill="none" />
          </>
        )}

        {!isFeatureless && accessory === 'spark' && (
          <>
            {/* Vintage style multi-point star sparks */}
            <path d="M 14 24 L 14 32 M 10 28 L 18 28" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
            <path d="M 86 28 L 86 34 M 83 31 L 89 31" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" />
          </>
        )}

        {!isFeatureless && accessory === 'leaf' && (
          <>
            {/* Floating leaf outline */}
            <path d="M 10 26 Q 16 26 14 32 C 10 32, 8 28, 10 26 Z" fill="none" stroke="#000000" strokeWidth="1.8" />
            <path d="M 86 28 Q 89 33 85 34" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" />
          </>
        )}

        {!isFeatureless && accessory === 'binary' && (
          <>
            {/* Minimal binary codes */}
            <text x="8" y="30" fill="#000000" fontSize="7" fontFamily="monospace" fontWeight="bold">01</text>
            <text x="82" y="32" fill="#000000" fontSize="7" fontFamily="monospace" fontWeight="bold">10</text>
          </>
        )}

        {!isFeatureless && accessory === 'tear' && (
          <>
            {/* Teardrop representing sadness/reflection */}
            <path d="M 14 26 C 14 26 17 30 14 32 C 12 32, 11 30, 14 26 Z" fill="#000000" stroke="#000000" strokeWidth="1" />
            <circle cx="85" cy="30" r="1.5" fill="#000000" />
          </>
        )}

        {!isFeatureless && accessory === 'pixelSpark' && (
          <>
            {/* Little floating pixel blocks */}
            <rect x="11" y="26" width="4" height="4" fill="#000000" />
            <rect x="15" y="30" width="3" height="3" fill="#000000" />
            <rect x="84" y="28" width="4" height="4" fill="#000000" />
          </>
        )}
      </svg>
    </div>
  );
}

export function calculatePersonaMatches(history: Track[]) {
  // If no history, return default matching values
  if (!history || history.length === 0) {
    return MASCOT_PROFILES.map((p, idx) => ({
      profileId: p.id,
      score: 55 + (idx * 3) % 15, // a nice varied spread to look organic
      isBestMatch: idx === 0, // default match first
      reason: "No playing footprint found. Please play some curated songs to trigger real-time mathematical matching."
    }));
  }

  // Calculate averages of the history
  const total = history.length;
  let sumEnergy = 0;
  let sumValence = 0;
  let sumBpm = 0;
  
  const synthTypeCounts: Record<string, number> = {};
  const scaleCounts: Record<string, number> = {};
  const tagCounts: Record<string, number> = {};

  history.forEach(t => {
    sumEnergy += t.energy ?? 0.5;
    sumValence += t.valence ?? 0.5;
    sumBpm += t.synthesis?.bpm ?? 80;
    
    const synthType = t.synthesis?.synthType;
    if (synthType) synthTypeCounts[synthType] = (synthTypeCounts[synthType] || 0) + 1;

    const scale = t.synthesis?.scale;
    if (scale) scaleCounts[scale] = (scaleCounts[scale] || 0) + 1;

    if (t.tags) {
      t.tags.forEach(tag => {
        const lowerTag = tag.toLowerCase();
        tagCounts[lowerTag] = (tagCounts[lowerTag] || 0) + 1;
      });
    }
  });

  const avgEnergy = sumEnergy / total;
  const avgValence = sumValence / total;
  const avgBpm = sumBpm / total;

  // Find most frequent
  let topSynthType = "";
  let maxSynthCount = 0;
  Object.entries(synthTypeCounts).forEach(([k, v]) => {
    if (v > maxSynthCount) {
      maxSynthCount = v;
      topSynthType = k;
    }
  });

  let topScale = "";
  let maxScaleCount = 0;
  Object.entries(scaleCounts).forEach(([k, v]) => {
    if (v > maxScaleCount) {
      maxScaleCount = v;
      topScale = k;
    }
  });

  // Score each profile
  const matches = MASCOT_PROFILES.map(p => {
    let score = 100;

    // 1. Energy penalty (max 35 pts)
    const energyDiff = Math.abs(avgEnergy - p.targetEnergy);
    score -= energyDiff * 35;

    // 2. Valence penalty (max 35 pts)
    const valenceDiff = Math.abs(avgValence - p.targetValence);
    score -= valenceDiff * 35;

    // 3. BPM penalty (max 15 pts)
    const bpmDiff = Math.abs(avgBpm - p.targetBpm);
    score -= Math.min(15, (bpmDiff / 60) * 15);

    // 4. Synth Type bonus (10 pts)
    if (p.targetSynthType === topSynthType) {
      score += 10;
    }

    // 5. Scale bonus (5 pts)
    if (p.targetScale === topScale) {
      score += 5;
    }

    // 6. Tag bonus (5 pts)
    if (p.targetTag && tagCounts[p.targetTag.toLowerCase()]) {
      score += 5;
    }

    // Keep score inside 35 - 99 range
    const finalPercent = Math.max(35, Math.min(99, Math.round(score)));

    // Generate custom analytic explanation
    let reason = "";
    if (energyDiff < 0.15 && valenceDiff < 0.15) {
      reason = `Aligned beautifully with your average acoustic velocity and comfort zones.`;
    } else if (p.targetSynthType === topSynthType) {
      reason = `Driven by your active preference for ${p.targetSynthType} sound synthesis.`;
    } else if (Math.abs(avgBpm - p.targetBpm) < 15) {
      reason = `Synced perfectly with your recent average speed profile of ${Math.round(avgBpm)} BPM.`;
    } else {
      reason = `Connected to your structural affinity for ${p.targetScale} scale layers.`;
    }

    return {
      profileId: p.id,
      score: finalPercent,
      isBestMatch: false,
      reason
    };
  });

  // Determine best match
  let maxScore = -1;
  let bestIndex = 0;
  matches.forEach((m, idx) => {
    if (m.score > maxScore) {
      maxScore = m.score;
      bestIndex = idx;
    }
  });

  matches[bestIndex].isBestMatch = true;

  return matches;
}

export interface ThemePalette {
  bgColor: string;          // Main background (e.g., 'bg-emerald-50')
  themeBorder: string;      // Vibrant border (e.g., 'border-emerald-500')
  themeText: string;        // Accent text (e.g., 'text-emerald-600')
  themeTextDark: string;    // Contraste text (e.g., 'text-emerald-900')
  themeBg: string;          // Dynamic background fill (e.g., 'bg-emerald-500')
  themeBgLight: string;     // Lighter tint background (e.g., 'bg-emerald-100')
  themeBgHover: string;     // Hover background (e.g., 'hover:bg-emerald-600')
  themeRing: string;        // Ring utility (e.g., 'ring-emerald-500')
  themeAccent: string;      // HTML Range Input accent (e.g., 'accent-emerald-500')
}

const THEME_PALETTES: Record<string, ThemePalette> = {
  emerald: {
    bgColor: "bg-emerald-50/70",
    themeBorder: "border-emerald-500/20",
    themeText: "text-emerald-600",
    themeTextDark: "text-emerald-900",
    themeBg: "bg-emerald-500",
    themeBgLight: "bg-emerald-100",
    themeBgHover: "hover:bg-emerald-600",
    themeRing: "ring-emerald-400",
    themeAccent: "accent-emerald-500"
  },
  indigo: {
    bgColor: "bg-indigo-50/70",
    themeBorder: "border-indigo-500/20",
    themeText: "text-indigo-600",
    themeTextDark: "text-indigo-900",
    themeBg: "bg-indigo-500",
    themeBgLight: "bg-indigo-100",
    themeBgHover: "hover:bg-indigo-600",
    themeRing: "ring-indigo-400",
    themeAccent: "accent-indigo-500"
  },
  sky: {
    bgColor: "bg-sky-50/70",
    themeBorder: "border-sky-500/20",
    themeText: "text-sky-600",
    themeTextDark: "text-sky-900",
    themeBg: "bg-sky-500",
    themeBgLight: "bg-sky-100",
    themeBgHover: "hover:bg-sky-600",
    themeRing: "ring-sky-400",
    themeAccent: "accent-sky-500"
  },
  amber: {
    bgColor: "bg-amber-50/70",
    themeBorder: "border-amber-500/20",
    themeText: "text-amber-600",
    themeTextDark: "text-amber-950",
    themeBg: "bg-amber-500",
    themeBgLight: "bg-amber-100",
    themeBgHover: "hover:bg-amber-600",
    themeRing: "ring-amber-400",
    themeAccent: "accent-amber-500"
  },
  lime: {
    bgColor: "bg-lime-50/70",
    themeBorder: "border-lime-500/20",
    themeText: "text-lime-600",
    themeTextDark: "text-lime-950",
    themeBg: "bg-lime-500",
    themeBgLight: "bg-lime-100",
    themeBgHover: "hover:bg-lime-600",
    themeRing: "ring-lime-400",
    themeAccent: "accent-lime-500"
  },
  slate: {
    bgColor: "bg-slate-50/70",
    themeBorder: "border-slate-500/20",
    themeText: "text-slate-600",
    themeTextDark: "text-slate-900",
    themeBg: "bg-slate-500",
    themeBgLight: "bg-slate-100",
    themeBgHover: "hover:bg-slate-600",
    themeRing: "ring-slate-400",
    themeAccent: "accent-slate-500"
  },
  rose: {
    bgColor: "bg-rose-50/70",
    themeBorder: "border-rose-500/20",
    themeText: "text-rose-600",
    themeTextDark: "text-rose-900",
    themeBg: "bg-rose-500",
    themeBgLight: "bg-rose-100",
    themeBgHover: "hover:bg-rose-600",
    themeRing: "ring-rose-400",
    themeAccent: "accent-rose-500"
  },
  fuchsia: {
    bgColor: "bg-fuchsia-50/70",
    themeBorder: "border-fuchsia-500/20",
    themeText: "text-fuchsia-600",
    themeTextDark: "text-fuchsia-900",
    themeBg: "bg-fuchsia-500",
    themeBgLight: "bg-fuchsia-100",
    themeBgHover: "hover:bg-fuchsia-600",
    themeRing: "ring-fuchsia-400",
    themeAccent: "accent-fuchsia-500"
  }
};

export function getProfileTheme(color: string): ThemePalette {
  return THEME_PALETTES[color] || THEME_PALETTES.emerald;
}

