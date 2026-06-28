/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Radio, Music, Cpu, SlidersHorizontal } from 'lucide-react';
import { Track } from '../types';
import audioEngine from './AudioEngine';
import { MASCOT_PROFILES, getProfileTheme } from './MascotProfiles';

interface MusicPlayerProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  activeProfileId?: string;
}

const COLOR_MAP: Record<string, { dark: string, light: string }> = {
  sky: { dark: '#0284c7', light: '#38bdf8' },
  indigo: { dark: '#4f46e5', light: '#818cf8' },
  emerald: { dark: '#059669', light: '#34d399' },
  amber: { dark: '#d97706', light: '#fbbf24' },
  slate: { dark: '#475569', light: '#94a3b8' },
  orange: { dark: '#ea580c', light: '#fb923c' },
  rose: { dark: '#e11d48', light: '#f43f5e' },
  violet: { dark: '#9333ea', light: '#c084fc' },
  lime: { dark: '#65a30d', light: '#a3e635' },
  fuchsia: { dark: '#c026d3', light: '#f472b6' },
  teal: { dark: '#0d9488', light: '#2dd4bf' }
};

export default function MusicPlayer({
  currentTrack,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrev,
  activeProfileId
}: MusicPlayerProps) {
  const activeProfile = MASCOT_PROFILES.find(p => p.id === activeProfileId) || MASCOT_PROFILES[0];
  const theme = getProfileTheme(activeProfile.color);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [progress, setProgress] = useState(0); // playing time in seconds
  const progressRef = useRef(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [showSynthDetails, setShowSynthDetails] = useState(false);

  // Keep progressRef in sync with progress state
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  // Sync volume with audioEngine
  useEffect(() => {
    audioEngine.setVolume(isMuted ? 0 : volume);
  }, [volume, isMuted]);

  // Simulated track progress
  useEffect(() => {
    if (!isPlaying || !currentTrack) return;

    const interval = setInterval(() => {
      const nextProgress = progressRef.current + 1;
      if (nextProgress >= currentTrack.duration) {
        // Track finished -> auto play next
        onNext();
        setProgress(0);
      } else {
        setProgress(nextProgress);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, currentTrack, onNext]);

  // Reset progress when track changes
  useEffect(() => {
    setProgress(0);
  }, [currentTrack?.id]);

  // Real-time Canvas Frequency Visualizer Loop
  useEffect(() => {
    if (!canvasRef.current || !isPlaying) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const analyser = audioEngine.analyser;
    const bufferLength = analyser ? analyser.frequencyBinCount : 64;
    const dataArray = new Uint8Array(bufferLength);

    const activeColor = currentTrack ? (COLOR_MAP[currentTrack.color]?.light || '#171717') : '#171717';

    const drawVisualizer = () => {
      animId = requestAnimationFrame(drawVisualizer);

      const width = canvas.width;
      const height = canvas.height;

      // Read frequency data
      if (analyser) {
        analyser.getByteFrequencyData(dataArray);
      } else {
        // Fallback simulated frequencies if analyser not loaded yet
        for (let i = 0; i < bufferLength; i++) {
          dataArray[i] = Math.sin(Date.now() * 0.003 + i * 0.2) * 40 + 50;
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Draw a sleek line-based glowing visualizer
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = activeColor;
      ctx.shadowBlur = 4;
      ctx.shadowColor = activeColor;
      ctx.beginPath();

      const sliceWidth = width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        // Frequency amplitude scaled to canvas height
        const v = dataArray[i] / 255;
        const y = height - (v * height * 0.85) - 3; // buffer margin

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          // Draw smooth curves
          const xc = x + sliceWidth / 2;
          const yc = height - 3;
          ctx.quadraticCurveTo(x, y, xc, y);
        }

        x += sliceWidth;
      }

      ctx.lineTo(width, height - 3);
      ctx.stroke();

      // Draw subtle secondary mirrored wave in background
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(115, 115, 115, 0.15)';
      ctx.beginPath();
      let x2 = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[bufferLength - 1 - i] / 255;
        const y = height - (v * height * 0.5) - 3;
        if (i === 0) ctx.moveTo(x2, y);
        else ctx.lineTo(x2, y);
        x2 += sliceWidth;
      }
      ctx.stroke();
    };

    drawVisualizer();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isPlaying, currentTrack]);

  if (!currentTrack) return null;

  const trackColor = COLOR_MAP[currentTrack.color] || COLOR_MAP.slate;

  // Formatting seconds: mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const bar = e.currentTarget;
    const rect = bar.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const clickPercentage = clickX / width;
    const newProgress = Math.floor(clickPercentage * currentTrack.duration);
    setProgress(newProgress);
  };

  return (
    <div className="w-full border-t border-black/10 bg-white/60 backdrop-blur-lg py-3.5 px-4 md:px-8 shrink-0 z-40 transition-colors duration-500" id="persistent-music-player">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 150, damping: 20 }}
        className="w-full max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-3 justify-between relative"
      >
        
        {/* Playback Progress Timeline (Spans the top of player card) */}
        <div className="absolute top-0 left-0 right-0 h-1 -mt-3.5 cursor-pointer group" onClick={handleProgressBarClick} id="timeline-bar">
          <div className="w-full h-[3px] bg-black/10 group-hover:h-1.5 transition-all relative overflow-hidden rounded-none">
            <div
              className="h-full transition-all rounded-none animate-pulse"
              style={{
                width: `${(progress / currentTrack.duration) * 100}%`,
                backgroundColor: currentTrack ? (COLOR_MAP[currentTrack.color]?.light || '#000000') : '#000000'
              }}
            />
          </div>
        </div>

        {/* 1. Track Cover Art, Title, Artist */}
        <div className="flex items-center gap-3.5 w-full md:w-auto shrink-0 select-none" id="player-track-info">
          {/* Flat spinning disk */}
          <div className="relative w-12 h-12 rounded-none overflow-hidden shrink-0 border border-black bg-black flex items-center justify-center">
            {/* Spinning virtual record art in white and black */}
            <motion.div
              animate={isPlaying ? { rotate: 360 } : {}}
              transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
              className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center relative"
            >
              <div className="w-4 h-4 rounded-full border border-white/30 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
              </div>
            </motion.div>
          </div>

          <div className="min-w-0 flex-1 md:flex-initial md:max-w-[200px]">
            <h3 className="text-xs font-mono font-bold uppercase text-black truncate leading-snug">
              {currentTrack.title}
            </h3>
            <p className="text-[10px] text-zinc-400 font-mono mt-0.5 truncate flex items-center gap-1">
              <span>{currentTrack.artist === "Zero Note Synthesizer" ? "✧ AI Synth" : currentTrack.artist}</span>
              <span className="text-zinc-300">•</span>
              <span className="uppercase">{currentTrack.synthesis.key} {currentTrack.synthesis.scale}</span>
            </p>
          </div>

          {/* Toggle Tech details details */}
          <button
            onClick={() => setShowSynthDetails(!showSynthDetails)}
            className={`p-1.5 rounded-none border transition-all cursor-pointer ${
              showSynthDetails 
                ? `${theme.themeBg} text-white border-black` 
                : 'text-zinc-400 border-black/15 hover:text-black hover:border-black/30 hover:bg-white/40'
            }`}
            title="Show AI Synth Live Parameters"
            id="btn-toggle-synth-details"
          >
            <Cpu className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 2. Audio Sequencer Visualizer Area (Centered on Desktop) */}
        <div className="hidden sm:block flex-1 max-w-[180px] h-10 px-2 shrink-0 relative" id="audio-visualizer-container">
          <canvas
            ref={canvasRef}
            width={180}
            height={40}
            className="w-full h-full"
            id="visualizer-canvas"
          />
        </div>

        {/* 3. Core playback transport controls */}
        <div className="flex items-center gap-4 shrink-0" id="playback-transport-controls">
          <button
            onClick={onPrev}
            className="text-zinc-400 hover:text-black transition-all cursor-pointer p-1 active:scale-90"
            id="btn-prev"
          >
            <SkipBack className="w-4 h-4 fill-current" />
          </button>

          <button
            onClick={onTogglePlay}
            className={`w-10 h-10 rounded-none border border-black/20 ${theme.themeBg} ${theme.themeBgHover} flex items-center justify-center text-white transition-all cursor-pointer active:scale-95`}
            id="btn-play-toggle"
          >
            {isPlaying ? (
              <Pause className="w-4.5 h-4.5 fill-current text-white" />
            ) : (
              <Play className="w-4.5 h-4.5 fill-current text-white ml-0.5" />
            )}
          </button>

          <button
            onClick={onNext}
            className="text-zinc-400 hover:text-black transition-all cursor-pointer p-1 active:scale-90"
            id="btn-next"
          >
            <SkipForward className="w-4 h-4 fill-current" />
          </button>

          <div className="text-[10px] text-zinc-400 font-mono w-20 text-center select-none shrink-0" id="time-display">
            {formatTime(progress)} / {formatTime(currentTrack.duration)}
          </div>
        </div>

        {/* 4. Volume controller */}
        <div className="flex items-center gap-2 w-full md:w-auto max-w-[140px] shrink-0" id="volume-panel">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-zinc-400 hover:text-black transition-all cursor-pointer p-1"
            id="btn-mute"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              setIsMuted(false);
            }}
            className={`w-full h-1 ${theme.themeAccent} bg-black/10 hover:bg-black/20 appearance-none cursor-pointer rounded-none transition-colors`}
            id="volume-slider"
          />
        </div>

        {/* 5. Expanded Floating Synthesizer dashboard overlay details */}
        <AnimatePresence>
          {showSynthDetails && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="absolute bottom-20 left-4 w-72 bg-black text-white border border-white p-4 rounded-none z-50 select-none font-mono text-[10px]"
              id="synth-details-panel"
            >
              <h4 className="flex items-center gap-1.5 text-xs font-bold text-zinc-300 uppercase tracking-widest pb-2 border-b border-zinc-800 mb-3">
                <Radio className="w-3.5 h-3.5" />
                <span>Web Audio Synthesizer Engine</span>
              </h4>

              <div className="space-y-2 text-zinc-300">
                <div className="flex justify-between">
                  <span>Lead Oscillator:</span>
                  <span className="text-white capitalize font-semibold">{currentTrack.synthesis.synthType}</span>
                </div>
                <div className="flex justify-between">
                  <span>Beat Style:</span>
                  <span className="text-white capitalize font-semibold">{currentTrack.synthesis.drums}</span>
                </div>
                <div className="flex justify-between">
                  <span>Harmony Key:</span>
                  <span className="text-white font-semibold">{currentTrack.synthesis.key} {currentTrack.synthesis.scale}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tempo Base:</span>
                  <span className="text-white font-semibold">{currentTrack.synthesis.bpm} BPM</span>
                </div>
                <div className="flex justify-between">
                  <span>Bass Style:</span>
                  <span className="text-white capitalize font-semibold">{currentTrack.synthesis.bassStyle}</span>
                </div>
                <div className="flex justify-between">
                  <span>Feedback Delay:</span>
                  <span className="text-white font-semibold">350ms (35% Feedback)</span>
                </div>
              </div>

              <p className="text-[9px] text-zinc-500 leading-normal mt-3 pt-2.5 border-t border-zinc-850">
                AI dynamically generates the synthesis parameters. All waveforms are generated locally in real-time by mixing sine, triangle, and sawtooth oscillators.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        
      </motion.div>
    </div>
  );
}
