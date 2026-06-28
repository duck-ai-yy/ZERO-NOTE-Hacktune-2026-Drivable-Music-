/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  ArrowLeft, 
  Volume2, 
  VolumeX, 
  Cpu, 
  SkipForward, 
  SkipBack, 
  Music, 
  Info, 
  Download,
  RefreshCw
} from 'lucide-react';
import { Track, DemoPipelineJob } from '../types';
import { MASCOT_PROFILES, getProfileTheme, MascotSvg } from './MascotProfiles';
import audioEngine from './AudioEngine';

interface KnowledgeGraphProps {
  tracks: Track[];
  moodDetected: string;
  explanation: string;
  onBack: () => void;
  onPlayTrack: (track: Track) => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  activeProfileId?: string;
  demoPipelineJob: DemoPipelineJob | null;
  onStartDemoPipeline: () => void;
}

const COLOR_MAP: Record<string, { light: string; dark: string; border: string; bg: string; glow: string }> = {
  sky: { light: '#e0f2fe', dark: '#0284c7', border: 'border-sky-500/30', bg: 'bg-sky-50', glow: 'rgba(14, 165, 233, 0.2)' },
  indigo: { light: '#e0e7ff', dark: '#4f46e5', border: 'border-indigo-500/30', bg: 'bg-indigo-50', glow: 'rgba(99, 102, 241, 0.2)' },
  emerald: { light: '#d1fae5', dark: '#059669', border: 'border-emerald-500/30', bg: 'bg-emerald-50', glow: 'rgba(16, 185, 129, 0.2)' },
  amber: { light: '#fef3c7', dark: '#d97706', border: 'border-amber-500/30', bg: 'bg-amber-50', glow: 'rgba(245, 158, 11, 0.2)' },
  slate: { light: '#f1f5f9', dark: '#475569', border: 'border-zinc-500/30', bg: 'bg-zinc-50', glow: 'rgba(71, 85, 105, 0.2)' },
  orange: { light: '#ffedd5', dark: '#ea580c', border: 'border-orange-500/30', bg: 'bg-orange-50', glow: 'rgba(249, 115, 22, 0.2)' },
  rose: { light: '#ffe4e6', dark: '#e11d48', border: 'border-rose-500/30', bg: 'bg-rose-50', glow: 'rgba(244, 63, 94, 0.2)' },
  violet: { light: '#f3e8ff', dark: '#9333ea', border: 'border-violet-500/30', bg: 'bg-violet-50', glow: 'rgba(168, 85, 247, 0.2)' },
  lime: { light: '#ecfccb', dark: '#65a30d', border: 'border-lime-500/30', bg: 'bg-lime-50', glow: 'rgba(132, 204, 22, 0.2)' },
  fuchsia: { light: '#fdf4ff', dark: '#c026d3', border: 'border-fuchsia-500/30', bg: 'bg-fuchsia-50', glow: 'rgba(217, 70, 239, 0.2)' },
  teal: { light: '#ccfbf1', dark: '#0d9488', border: 'border-teal-500/30', bg: 'bg-teal-50', glow: 'rgba(20, 184, 166, 0.2)' }
};

export default function KnowledgeGraph({
  tracks,
  moodDetected,
  explanation,
  onBack,
  onPlayTrack,
  currentTrack,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrev,
  activeProfileId,
  demoPipelineJob,
  onStartDemoPipeline
}: KnowledgeGraphProps) {
  const activeProfile = MASCOT_PROFILES.find(p => p.id === activeProfileId) || MASCOT_PROFILES[0];
  const theme = getProfileTheme(activeProfile.color);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Sync state for embedded player progress
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [showSynthDetails, setShowSynthDetails] = useState(false);
  const [isExportingAudio, setIsExportingAudio] = useState(false);
  const [exportingTrackId, setExportingTrackId] = useState<string | null>(null);
  const [isDrivableModalOpen, setIsDrivableModalOpen] = useState(false);

  const handleExportMp3 = async (trackToExport: Track) => {
    if (isExportingAudio) return;
    setIsExportingAudio(true);
    setExportingTrackId(trackToExport.id);

    try {
      const interleave = (inputL: Float32Array, inputR: Float32Array): Float32Array => {
        const length = inputL.length + inputR.length;
        const result = new Float32Array(length);
        let index = 0;
        let inputIndex = 0;
        while (index < length) {
          result[index++] = inputL[inputIndex];
          result[index++] = inputR[inputIndex];
          inputIndex++;
        }
        return result;
      };

      const writeString = (view: DataView, offset: number, stringStr: string) => {
        for (let i = 0; i < stringStr.length; i++) {
          view.setUint8(offset + i, stringStr.charCodeAt(i));
        }
      };

      const bufferToWav = (buffer: AudioBuffer): Blob => {
        const numOfChan = buffer.numberOfChannels;
        const sampleRateVal = buffer.sampleRate;
        const format = 1; // raw PCM
        const bitDepth = 16;
        
        let resultData;
        if (numOfChan === 2) {
          resultData = interleave(buffer.getChannelData(0), buffer.getChannelData(1));
        } else {
          resultData = buffer.getChannelData(0);
        }
        
        const bufferLength = resultData.length * 2;
        const arrayBuffer = new ArrayBuffer(44 + bufferLength);
        const view = new DataView(arrayBuffer);
        
        writeString(view, 0, 'RIFF');
        view.setUint32(4, 36 + bufferLength, true);
        writeString(view, 8, 'WAVE');
        writeString(view, 12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, format, true);
        view.setUint16(22, numOfChan, true);
        view.setUint32(24, sampleRateVal, true);
        view.setUint32(28, sampleRateVal * numOfChan * (bitDepth / 8), true);
        view.setUint16(32, numOfChan * (bitDepth / 8), true);
        view.setUint16(34, bitDepth, true);
        writeString(view, 36, 'data');
        view.setUint32(40, bufferLength, true);
        
        let offset = 44;
        for (let i = 0; i < resultData.length; i++, offset += 2) {
          let s = Math.max(-1, Math.min(1, resultData[i]));
          view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
        }
        
        return new Blob([view], { type: 'audio/wav' });
      };

      const durationSec = 15;
      const sampleRate = 44100;
      const OfflineCtxClass = window.OfflineAudioContext || (window as any).webkitOfflineAudioContext;
      const offlineCtx = new OfflineCtxClass(2, sampleRate * durationSec, sampleRate);

      const masterGain = offlineCtx.createGain();
      masterGain.gain.setValueAtTime(0.7, 0);

      const filterNode = offlineCtx.createBiquadFilter();
      filterNode.type = 'lowpass';
      const cutoff = 400 + trackToExport.energy * 1000;
      filterNode.frequency.setValueAtTime(cutoff, 0);
      filterNode.Q.setValueAtTime(1, 0);

      const delayNode = offlineCtx.createDelay(1.0);
      delayNode.delayTime.setValueAtTime(0.35, 0);
      const delayFeedback = offlineCtx.createGain();
      delayFeedback.gain.setValueAtTime(0.35, 0);

      filterNode.connect(delayNode);
      delayNode.connect(delayFeedback);
      delayFeedback.connect(delayNode);
      filterNode.connect(masterGain);
      delayNode.connect(masterGain);
      masterGain.connect(offlineCtx.destination);

      const bpm = trackToExport.synthesis.bpm || 80;
      const stepDurationSec = 30 / bpm;
      const totalSteps = Math.ceil(durationSec / stepDurationSec);

      const synth = trackToExport.synthesis;
      const mtof = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
      
      const keysMap: Record<string, number> = {
        'C': 60, 'C#': 61, 'Db': 61, 'D': 62, 'D#': 63, 'Eb': 63,
        'E': 64, 'F': 65, 'F#': 66, 'Gb': 66, 'G': 67, 'G#': 68,
        'Ab': 68, 'A': 69, 'A#': 70, 'Bb': 70, 'B': 71
      };
      const matchName = synth.key.match(/^([A-G][#b]?)/);
      const name = matchName ? matchName[1] : 'C';
      const baseRoot = (keysMap[name] || 60) - 12;

      const getScaleOffsets = (scaleStr: string) => {
        switch (scaleStr) {
          case 'minor': return [0, 2, 3, 5, 7, 8, 10, 12];
          case 'pentatonic': return [0, 2, 4, 7, 9, 12, 14, 16];
          case 'ambient': return [0, 2, 4, 7, 11, 12, 14, 19];
          default: return [0, 2, 4, 5, 7, 9, 11, 12];
        }
      };
      const scale = getScaleOffsets(synth.scale);

      for (let step = 0; step < totalSteps; step++) {
        const time = step * stepDurationSec;
        if (time >= durationSec - 0.2) break;

        if (step % 8 === 0) {
          const chordDegree = step === 0 ? 0 : step === 8 ? 5 : 3;
          const chordOffsets = synth.scale === 'minor' ? [0, 3, 7, 10] : [0, 4, 7, 11];
          chordOffsets.forEach((offset, idx) => {
            const note = baseRoot + scale[(chordDegree + idx) % scale.length] + (idx > 1 ? 0 : -12);
            const osc = offlineCtx.createOscillator();
            const gainNode = offlineCtx.createGain();
            osc.type = synth.scale === 'synthwave' ? 'sawtooth' : 'triangle';
            osc.frequency.setValueAtTime(mtof(note), time);

            const padDuration = stepDurationSec * 8;
            gainNode.gain.setValueAtTime(0, time);
            gainNode.gain.linearRampToValueAtTime(0.08, time + 0.5);
            gainNode.gain.setValueAtTime(0.08, time + padDuration - 1.5);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, time + padDuration);

            osc.connect(gainNode);
            gainNode.connect(filterNode);
            osc.start(time);
            osc.stop(time + padDuration);
          });
        }

        if (synth.bassStyle !== 'none' && (step % 4 === 0 || (synth.bassStyle === 'pulse' && step % 2 === 0))) {
          const noteOffset = step % 8 === 0 ? 0 : 7;
          const note = baseRoot - 12 + noteOffset;
          const osc = offlineCtx.createOscillator();
          const gainNode = offlineCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(mtof(note), time);

          const bassDuration = stepDurationSec * 1.5;
          gainNode.gain.setValueAtTime(0, time);
          gainNode.gain.linearRampToValueAtTime(0.18, time + 0.05);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, time + bassDuration);

          osc.connect(gainNode);
          gainNode.connect(filterNode);
          osc.start(time);
          osc.stop(time + bassDuration);
        }

        const playMelodyProb = synth.synthType === 'chiptune' ? 0.7 : 0.45;
        if (step % 2 === 0 && (step === 2 || step === 6 || step === 10 || step === 14 || Math.random() < playMelodyProb)) {
          const notesInScale = [0, 2, 4, 7, 9, 11, 12, 14, 16];
          const targetNoteIdx = (step * 3) % notesInScale.length;
          const note = baseRoot + 12 + notesInScale[targetNoteIdx];
          const osc = offlineCtx.createOscillator();
          const gainNode = offlineCtx.createGain();
          osc.type = synth.synthType === 'chiptune' ? 'triangle' : 'triangle';
          osc.frequency.setValueAtTime(mtof(note), time);

          const leadDuration = stepDurationSec * 1.2;
          gainNode.gain.setValueAtTime(0, time);
          gainNode.gain.linearRampToValueAtTime(synth.synthType === 'chiptune' ? 0.05 : 0.08, time + 0.02);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, time + leadDuration);

          osc.connect(gainNode);
          gainNode.connect(filterNode);
          osc.start(time);
          osc.stop(time + leadDuration);
        }

        if (synth.drums !== 'none') {
          const isLofi = synth.drums === 'lofi';
          const isSynth = synth.drums === 'synth';

          if (step === 0 || step === 8 || step === 10) {
            const osc = offlineCtx.createOscillator();
            const gainNode = offlineCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(isLofi ? 100 : 150, time);
            osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.15);

            gainNode.gain.setValueAtTime(0, time);
            gainNode.gain.linearRampToValueAtTime(0.35, time + 0.005);
            gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

            osc.connect(gainNode);
            gainNode.connect(masterGain);
            osc.start(time);
            osc.stop(time + 0.2);
          }

          if (step === 4 || step === 12) {
            if (isLofi) {
              const osc = offlineCtx.createOscillator();
              const gainNode = offlineCtx.createGain();
              const snFilter = offlineCtx.createBiquadFilter();
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(450, time);
              snFilter.type = 'bandpass';
              snFilter.frequency.setValueAtTime(1500, time);
              snFilter.Q.setValueAtTime(3, time);

              gainNode.gain.setValueAtTime(0, time);
              gainNode.gain.linearRampToValueAtTime(0.12, time + 0.002);
              gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

              osc.connect(snFilter);
              snFilter.connect(gainNode);
              gainNode.connect(masterGain);
              osc.start(time);
              osc.stop(time + 0.06);
            } else {
              const bSize = sampleRate * 0.2;
              const buffer = offlineCtx.createBuffer(1, bSize, sampleRate);
              const d = buffer.getChannelData(0);
              for (let i = 0; i < bSize; i++) d[i] = Math.random() * 2 - 1;
              const noise = offlineCtx.createBufferSource();
              noise.buffer = buffer;

              const snFilter = offlineCtx.createBiquadFilter();
              snFilter.type = 'bandpass';
              snFilter.frequency.setValueAtTime(isSynth ? 1200 : 1000, time);

              const gainNode = offlineCtx.createGain();
              gainNode.gain.setValueAtTime(0, time);
              gainNode.gain.linearRampToValueAtTime(0.1, time + 0.005);
              gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

              noise.connect(snFilter);
              snFilter.connect(gainNode);
              gainNode.connect(masterGain);
              noise.start(time);
              noise.stop(time + 0.2);
            }
          }

          if (step % 2 === 0) {
            const vol = (step % 4 === 0 ? 0.04 : 0.02);
            const bSize = sampleRate * 0.04;
            const buffer = offlineCtx.createBuffer(1, bSize, sampleRate);
            const d = buffer.getChannelData(0);
            for (let i = 0; i < bSize; i++) d[i] = Math.random() * 2 - 1;
            const noise = offlineCtx.createBufferSource();
            noise.buffer = buffer;

            const hhFilter = offlineCtx.createBiquadFilter();
            hhFilter.type = 'highpass';
            hhFilter.frequency.setValueAtTime(7000, time);

            const gainNode = offlineCtx.createGain();
            gainNode.gain.setValueAtTime(0, time);
            gainNode.gain.linearRampToValueAtTime(vol, time + 0.002);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, time + 0.035);

            noise.connect(hhFilter);
            hhFilter.connect(gainNode);
            gainNode.connect(masterGain);
            noise.start(time);
            noise.stop(time + 0.04);
          }
        }
      }

      const renderedBuffer = await offlineCtx.startRendering();
      const wavBlob = bufferToWav(renderedBuffer);

      const downloadUrl = URL.createObjectURL(wavBlob);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", downloadUrl);
      const fileName = `${trackToExport.title.toLowerCase().replace(/\s+/g, '_')}.mp3`;
      downloadAnchor.setAttribute("download", fileName);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error("Audio export failed", err);
    } finally {
      setIsExportingAudio(false);
      setExportingTrackId(null);
    }
  };

  const handleExport = () => {
    try {
      const exportData = {
        zero_note_mood: moodDetected,
        personality_profile: activeProfile.name,
        profile_sub: activeProfile.subName,
        generation_date: new Date().toISOString(),
        synthesized_explanation: explanation,
        tracks: tracks.slice(0, 3).map((t, idx) => ({
          rank: idx + 1,
          title: t.title,
          artist: t.artist,
          match_percentage: `${(t.relevance * 100).toFixed(0)}%`,
          key: t.synthesis.key,
          scale: t.synthesis.scale,
          bpm: t.synthesis.bpm,
          synth_type: t.synthesis.synthType,
          drums_style: t.synthesis.drums,
          bass_style: t.synthesis.bassStyle,
          tags: t.tags
        }))
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `zero_note_synthesis_map_${moodDetected.toLowerCase().replace(/\s+/g, '_')}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      console.error("Export failed", err);
    }
  };

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  // Sync volume settings with Audio Engine
  useEffect(() => {
    audioEngine.setVolume(isMuted ? 0 : volume);
  }, [volume, isMuted]);

  // Simulated player progress timer
  useEffect(() => {
    if (!isPlaying || !currentTrack) return;

    const interval = setInterval(() => {
      const nextProgress = progressRef.current + 1;
      if (nextProgress >= currentTrack.duration) {
        onNext();
        setProgress(0);
      } else {
        setProgress(nextProgress);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, currentTrack, onNext]);

  // Reset timeline progress when the song changes
  useEffect(() => {
    setProgress(0);
  }, [currentTrack?.id]);

  // Waveform canvas frequency loop
  useEffect(() => {
    if (!canvasRef.current || !isPlaying) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const analyser = audioEngine.analyser;
    const bufferLength = analyser ? analyser.frequencyBinCount : 64;
    const dataArray = new Uint8Array(bufferLength);

    const activeColor = currentTrack ? (COLOR_MAP[currentTrack.color]?.dark || '#171717') : '#171717';

    const drawVisualizer = () => {
      animId = requestAnimationFrame(drawVisualizer);

      const width = canvas.width;
      const height = canvas.height;

      if (analyser) {
        analyser.getByteFrequencyData(dataArray);
      } else {
        // Mock fallback if audio node is inactive
        for (let i = 0; i < bufferLength; i++) {
          dataArray[i] = Math.sin(Date.now() * 0.0035 + i * 0.25) * 35 + 45;
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Draw main glowing frequency line
      ctx.lineWidth = 3;
      ctx.strokeStyle = activeColor;
      ctx.shadowBlur = 6;
      ctx.shadowColor = activeColor;
      ctx.beginPath();

      const sliceWidth = width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 255;
        const y = height - (v * height * 0.82) - 4;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          const xc = x + sliceWidth / 2;
          ctx.quadraticCurveTo(x, y, xc, y);
        }
        x += sliceWidth;
      }
      ctx.lineTo(width, height - 4);
      ctx.stroke();

      // Mirror subtle secondary wave in background
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(0,0,0,0.06)';
      ctx.beginPath();
      let x2 = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[bufferLength - 1 - i] / 255;
        const y = height - (v * height * 0.45) - 4;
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

  // Formatter mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!currentTrack) return;
    const bar = e.currentTarget;
    const rect = bar.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const percentage = clickX / width;
    const newProgress = Math.floor(percentage * currentTrack.duration);
    setProgress(newProgress);
  };

  const handleDownloadDrivablePackage = () => {
    if (!demoPipelineJob?.downloadUrl) return;
    window.location.href = demoPipelineJob.downloadUrl;
  };

  const pipelineBusy = Boolean(demoPipelineJob && !['done', 'error'].includes(demoPipelineJob.status));
  const pipelineSteps = demoPipelineJob?.steps || [];

  return (
    <div className="relative w-full min-h-screen bg-zinc-50 flex flex-col p-4 md:p-8 select-none" id="recommendations-root">
      
      {/* 1. Header Navigation Bar */}
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between mb-6 z-10" id="recommendations-header">
        <button
          onClick={onBack}
          className={`flex items-center gap-1.5 text-xs font-mono font-bold uppercase ${theme.themeText} hover:scale-102 transition-all cursor-pointer group`}
          id="btn-back-to-home"
        >
          <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
          <span>Back to Calibration</span>
        </button>

        <div aria-hidden="true" />
      </div>

      <AnimatePresence>
        {isDrivableModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/35 backdrop-blur-sm flex items-center justify-center p-4"
            id="drivable-export-modal"
            onClick={() => setIsDrivableModalOpen(false)}
          >
            <motion.div
              initial={{ y: 24, scale: 0.98, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 24, scale: 0.98, opacity: 0 }}
              className="w-full max-w-2xl bg-white border-2 border-black shadow-[8px_8px_0px_#000000] p-5 md:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b-2 border-black/10 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Cpu className={`w-4 h-4 ${theme.themeText}`} />
                    <h3 className="text-sm font-mono font-black uppercase tracking-wider text-black">
                      Cyanite x LALAL.AI x Drivable Export
                    </h3>
                  </div>
                  <p className="text-[10px] md:text-xs font-mono text-zinc-500 uppercase leading-relaxed">
                    Latin Sunrise: 109 BPM. Export builds a 36s Drivable layer package from Cyanite metadata and LALAL.AI stems.
                  </p>
                </div>
                <button
                  onClick={() => setIsDrivableModalOpen(false)}
                  className="px-2 py-1 border border-black/20 text-[10px] font-mono font-bold uppercase hover:bg-black hover:text-white transition-all"
                >
                  Close
                </button>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="text-[10px] font-mono font-bold uppercase text-zinc-500">
                    {demoPipelineJob?.message || 'Ready to generate Zero Note package'}
                  </span>
                  <span className="text-[10px] font-mono font-black text-black">
                    {demoPipelineJob?.progress || 0}%
                  </span>
                </div>
                <div className="h-2 border border-black bg-zinc-100 overflow-hidden">
                  <div
                    className={`h-full ${theme.themeBg} transition-all duration-500`}
                    style={{ width: `${demoPipelineJob?.progress || 0}%` }}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-4">
                  {pipelineSteps.map((step) => (
                    <div key={step.id} className="border border-black/15 bg-zinc-50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] font-mono font-black uppercase text-black truncate">
                          {step.label}
                        </span>
                        <span className={`text-[8px] font-mono font-bold uppercase ${
                          step.status === 'done' ? 'text-emerald-600' :
                          step.status === 'warning' ? 'text-amber-600' :
                          step.status === 'error' ? 'text-rose-600' :
                          step.status === 'running' ? theme.themeText :
                          'text-zinc-400'
                        }`}>
                          {step.status}
                        </span>
                      </div>
                      <p className="text-[9px] font-mono text-zinc-500 leading-snug mt-1">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>

                {demoPipelineJob?.error && (
                  <p className="mt-3 text-[10px] font-mono text-rose-600 uppercase">
                    {demoPipelineJob.error}
                  </p>
                )}

                <button
                  onClick={demoPipelineJob?.status === 'done' ? handleDownloadDrivablePackage : onStartDemoPipeline}
                  disabled={pipelineBusy}
                  className={`w-full mt-5 h-11 px-4 border-2 border-black font-mono text-xs font-black uppercase transition-all cursor-pointer disabled:cursor-wait disabled:opacity-70 flex items-center justify-center gap-2 ${
                    demoPipelineJob?.status === 'done'
                      ? 'bg-emerald-400 text-black hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_#000000]'
                      : `${theme.themeBg} text-white hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_#000000]`
                  }`}
                  id="btn-modal-export-drivable-zip"
                >
                  {pipelineBusy ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>{demoPipelineJob?.status === 'done' ? 'Download Zero Note ZIP' : 'Generate Zero Note ZIP'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Bento Grid Layout */}
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="recommendations-grid">
        
        {/* Left Hand: Persona Info & Audio Control Hub (4 Cols) */}
        <div className="lg:col-span-4 space-y-6" id="dashboard-left-deck">
          
          {/* Persona Card */}
          <div className="bg-white border-2 border-black p-5 relative overflow-hidden" id="persona-showcase-card">
            <div className="flex flex-col items-center text-center mt-3">
              {/* Spinning or bouncing mascot */}
              <motion.div
                animate={isPlaying ? {
                  y: [0, -8, 0],
                  rotate: [-3, 3, -3],
                } : {}}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative mb-4"
              >
                <div className={`absolute inset-0 rounded-full opacity-20 filter blur-lg ${activeProfile.bgColor}`} />
                <MascotSvg profileId={activeProfile.id} sizeClass="w-28 h-28" />
              </motion.div>

              <span className={`text-[10px] font-mono uppercase tracking-widest font-bold px-2 py-0.5 border ${theme.themeAccent} mb-1.5`}>
                {activeProfile.subName}
              </span>
              <h2 className="text-lg font-mono font-black text-black uppercase tracking-wider">
                {activeProfile.name}
              </h2>
              
              <p className="text-xs text-zinc-500 leading-relaxed font-mono italic mt-3 px-2">
                “ {explanation} ”
              </p>

              <div className="w-full border-t border-black/10 mt-4 pt-3.5 flex justify-between items-center text-[10px] font-mono text-zinc-400">
                <span>GENRES:</span>
                <span className="text-black font-bold uppercase">{activeProfile.genres.join(' • ')}</span>
              </div>
            </div>
          </div>

          {/* Embedded Premium Audio Player Card */}
          <div className="bg-white border-2 border-black p-5 relative" id="embedded-music-player">
            <h3 className="text-xs font-mono font-black uppercase tracking-wider mb-4 pb-2 border-b-2 border-black/10 flex items-center gap-1.5 text-black">
              <Music className="w-3.5 h-3.5" />
              <span>Embedded Music Player</span>
            </h3>

            {currentTrack ? (
              <div className="space-y-4" id="player-active-content">
                
                {/* Track Info */}
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 border-2 border-black flex items-center justify-center font-mono text-[10px] font-bold`} style={{ backgroundColor: COLOR_MAP[currentTrack.color]?.light }}>
                    {currentTrack.synthesis.key}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-mono font-bold uppercase text-black truncate">
                      {currentTrack.title}
                    </h4>
                    <p className="text-[10px] text-zinc-400 font-mono mt-0.5 truncate">
                      {currentTrack.artist === "Zero Note Synthesizer" ? "✧ AI Synth" : currentTrack.artist}
                    </p>
                  </div>
                  
                  {/* CPU synth info trigger */}
                  <button
                    onClick={() => setShowSynthDetails(!showSynthDetails)}
                    className={`p-1.5 border-2 border-black cursor-pointer transition-all ${
                      showSynthDetails 
                        ? `${theme.themeBg} text-white` 
                        : 'bg-white text-black hover:bg-zinc-100'
                    }`}
                    title="Live Synthesis Parameters"
                  >
                    <Cpu className="w-4 h-4" />
                  </button>
                </div>

                {/* Simulated Waveform Visualizer */}
                <div className="w-full h-11 bg-zinc-50 border border-black/15 relative overflow-hidden" id="visualizer-wrapper">
                  {isPlaying ? (
                    <canvas
                      ref={canvasRef}
                      width={280}
                      height={44}
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[9px] font-mono text-zinc-400">
                      AUDIO VISUALIZER STANDBY
                    </div>
                  )}
                </div>

                {/* Timeline Progress Slider */}
                <div className="space-y-1.5" id="timeline-controls">
                  <div 
                    className="w-full h-2.5 bg-zinc-100 border border-black cursor-pointer relative overflow-hidden group" 
                    onClick={handleProgressBarClick}
                  >
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${(progress / currentTrack.duration) * 100}%`,
                        backgroundColor: COLOR_MAP[currentTrack.color]?.dark || '#000000'
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] font-mono text-zinc-400">
                    <span>{formatTime(progress)}</span>
                    <span>{formatTime(currentTrack.duration)}</span>
                  </div>
                </div>

                {/* Playback Controls Row */}
                <div className="flex items-center justify-center gap-4 py-1" id="playback-buttons-deck">
                  <button
                    onClick={onPrev}
                    className="p-1.5 border-2 border-black bg-white hover:bg-zinc-50 cursor-pointer active:scale-95 transition-all"
                  >
                    <SkipBack className="w-4 h-4 text-black fill-current" />
                  </button>

                  <button
                    onClick={onTogglePlay}
                    className={`w-11 h-11 border-2 border-black flex items-center justify-center text-white cursor-pointer active:scale-95 transition-all shadow-[2px_2px_0px_#000000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#000000] ${theme.themeBg} ${theme.themeBgHover}`}
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 fill-current text-white" />
                    ) : (
                      <Play className="w-4 h-4 fill-current text-white ml-0.5" />
                    )}
                  </button>

                  <button
                    onClick={onNext}
                    className="p-1.5 border-2 border-black bg-white hover:bg-zinc-50 cursor-pointer active:scale-95 transition-all"
                  >
                    <SkipForward className="w-4 h-4 text-black fill-current" />
                  </button>
                </div>

                {/* Volume slider control */}
                <div className="flex items-center gap-2 pt-2 border-t border-black/5" id="volume-control-panel">
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="text-zinc-500 hover:text-black transition-all cursor-pointer"
                  >
                    {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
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
                    className="w-full h-1 bg-zinc-200 appearance-none cursor-pointer accent-black"
                  />
                </div>

                {/* Export track as Audio MP3 */}
                <div className="pt-2.5 border-t border-black/5" id="player-export-audio-container">
                  <button
                    onClick={() => handleExportMp3(currentTrack)}
                    disabled={isExportingAudio}
                    className="w-full py-2 border-2 border-black font-mono text-[10px] font-bold uppercase tracking-widest bg-black text-white hover:bg-white hover:text-black hover:shadow-[3px_3px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                    id="btn-export-audio"
                    title="Export currently loaded generative track to standard MP3 format"
                  >
                    <Download className={`w-3.5 h-3.5 ${isExportingAudio && exportingTrackId === currentTrack.id ? 'animate-spin' : ''}`} />
                    <span>
                      {isExportingAudio && exportingTrackId === currentTrack.id 
                        ? 'Rendering High-Fidelity MP3...' 
                        : 'Export Track to MP3'}
                    </span>
                  </button>
                </div>

                {/* Synth technical live stats dropdown */}
                <AnimatePresence>
                  {showSynthDetails && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-zinc-55 border-t border-black/10 pt-3 mt-2 overflow-hidden font-mono text-[9px] text-zinc-600 space-y-1.5"
                      id="synth-details-dropdown"
                    >
                      <div className="flex justify-between">
                        <span>Lead Synth Oscillator:</span>
                        <span className="text-black font-bold uppercase">{currentTrack.synthesis.synthType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Scale Harmonic Signature:</span>
                        <span className="text-black font-bold uppercase">{currentTrack.synthesis.key} {currentTrack.synthesis.scale}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tempo Velocity:</span>
                        <span className="text-black font-bold">{currentTrack.synthesis.bpm} BPM</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Rhythm Pattern:</span>
                        <span className="text-black font-bold uppercase">{currentTrack.synthesis.drums}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Bass Sequence:</span>
                        <span className="text-black font-bold uppercase">{currentTrack.synthesis.bassStyle || "analog line"}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            ) : (
              <div className="text-center py-6 text-xs text-zinc-400 font-mono" id="player-empty-state">
                No track playing. Click on any card on the right to start listening!
              </div>
            )}
          </div>

        </div>

        {/* Right Hand: Cards-styled Music Recommendations Grid (8 Cols) */}
        <div className="lg:col-span-8 space-y-4" id="dashboard-right-deck">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-black pb-3" id="tracks-deck-header">
            <div>
              <h3 className="text-2xl md:text-3xl font-display uppercase text-fuchsia-500 tracking-wide flex flex-wrap items-center gap-2 [text-shadow:2px_2px_0px_#000000] leading-tight">
                <span>Top 3 Zero Note Picks</span>
                <span className="px-2.5 py-1 bg-fuchsia-500 text-white text-[10px] rounded-none tracking-widest border-2 border-black shadow-[2px_2px_0px_#000000] [text-shadow:none] font-mono font-black">
                  Curated
                </span>
              </h3>
            </div>
          </div>

          {/* Cards Grid list of tracks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="tracks-deck-cards-grid">
            {tracks.slice(0, 3).map((track, idx) => {
              const isCurrent = currentTrack?.id === track.id;
              const colors = COLOR_MAP[track.color] || COLOR_MAP.slate;
              const isMostRecommended = idx === 0;

              return (
                <div
                  key={track.id}
                  onClick={() => onPlayTrack(track)}
                  className={`bg-white border-2 border-black p-5 transition-all duration-200 cursor-pointer relative group flex flex-col justify-between ${
                    isMostRecommended 
                      ? 'md:col-span-2 min-h-[230px] border-black ring-4 ring-black/5 bg-gradient-to-br from-white to-zinc-50' 
                      : 'min-h-[190px]'
                  } ${
                    isCurrent 
                      ? 'shadow-[6px_6px_0px_#000000] translate-x-[-2px] translate-y-[-2px] border-black ring-2 ring-black/10' 
                      : 'hover:shadow-[6px_6px_0px_#000000] hover:translate-x-[-2px] hover:translate-y-[-2px]'
                  }`}
                  id={`track-card-${track.id}`}
                >
                  {isMostRecommended && (
                    <div className="absolute top-0 right-12 -translate-y-1/2 bg-amber-500 text-white text-[8px] font-mono font-bold px-2 py-0.5 uppercase tracking-wider border border-black shadow-xs">
                      ★ AI Best Match
                    </div>
                  )}

                  {/* Top Row: Info & Match Badge */}
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-mono font-bold ${isMostRecommended ? 'text-amber-600' : 'text-zinc-400'}`}>
                          {isMostRecommended ? 'PREMIUM PICK' : `RANK 0${idx + 1}`}
                        </span>
                        {isCurrent && (
                          <span className={`text-[8px] font-mono tracking-widest text-white px-1.5 py-[2px] bg-red-600 uppercase font-black animate-pulse`}>
                            Now Playing
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-bold font-mono px-2.5 py-1 border-2 border-black ${colors.bg}`} style={{ color: colors.dark }}>
                          {(track.relevance * 100).toFixed(0)}% MATCH
                        </span>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExportMp3(track);
                          }}
                          disabled={isExportingAudio}
                          className="p-1 border-2 border-black bg-white text-black hover:bg-black hover:text-white transition-all cursor-pointer relative z-10 disabled:opacity-40 disabled:cursor-not-allowed"
                          title="Export this specific track to standard MP3 file"
                        >
                          <Download className={`w-3.5 h-3.5 ${isExportingAudio && exportingTrackId === track.id ? 'animate-spin' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Title & Artist */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`${isMostRecommended ? 'w-11 h-11' : 'w-8 h-8'} flex items-center justify-center border-2 border-black shrink-0 relative overflow-hidden`} style={{ backgroundColor: colors.light }}>
                        {isCurrent && isPlaying ? (
                          /* Animated equalizer bars */
                          <div className="flex items-end gap-[2px] h-3.5">
                            <span className="w-[2px] bg-black animate-bounce h-2" style={{ animationDelay: '0.1s', animationDuration: '0.6s' }} />
                            <span className="w-[2px] bg-black animate-bounce h-3.5" style={{ animationDelay: '0.3s', animationDuration: '0.8s' }} />
                            <span className="w-[2px] bg-black animate-bounce h-1.5" style={{ animationDelay: '0s', animationDuration: '0.5s' }} />
                          </div>
                        ) : (
                          <Play className="w-3.5 h-3.5 text-black fill-current" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className={`${isMostRecommended ? 'text-sm md:text-base font-black' : 'text-xs font-bold'} font-mono uppercase text-black truncate group-hover:text-zinc-700 transition-colors`}>
                          {track.title}
                        </h4>
                        <p className="text-[10px] text-zinc-400 font-mono mt-0.5 truncate uppercase">
                          {track.artist === "Zero Note Synthesizer" ? "✧ AI Synth" : track.artist}
                        </p>
                      </div>
                    </div>

                    {/* AI Personalized Explanation */}
                    <p className={`${isMostRecommended ? 'text-xs text-zinc-700 font-mono leading-relaxed' : 'text-[10px] text-zinc-600 leading-normal line-clamp-3'} font-mono border-t border-black/5 pt-3 mb-3`}>
                      {track.explanation}
                    </p>
                  </div>

                  {/* Bottom Row Tags & Parameter Metadata Chips */}
                  <div className="flex flex-wrap gap-1.5 mt-auto pt-3 border-t border-black/5">
                    {track.tags.map((tag, tIdx) => (
                      <span key={tIdx} className={`px-2 py-0.5 text-[8px] font-mono tracking-wider bg-zinc-100 border border-black/10 text-zinc-700 uppercase`}>
                        #{tag}
                      </span>
                    ))}
                    <span className="px-2 py-0.5 text-[8px] font-mono bg-zinc-100 border border-black/10 text-zinc-600 font-bold uppercase">
                      {track.synthesis.key} {track.synthesis.scale}
                    </span>
                    <span className="px-2 py-0.5 text-[8px] font-mono bg-zinc-100 border border-black/10 text-zinc-600 font-bold">
                      {track.synthesis.bpm} BPM
                    </span>
                    {isMostRecommended && (
                      <span className="px-2 py-0.5 text-[8px] font-mono bg-amber-50 border border-amber-300 text-amber-700 font-bold uppercase ml-auto">
                        SYNTH MODE: {track.synthesis.synthType}
                      </span>
                    )}
                    {track.drivableDemo?.packageReady && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsDrivableModalOpen(true);
                          if (!demoPipelineJob) {
                            onStartDemoPipeline();
                          }
                        }}
                        className={`w-full mt-2 py-2 border-2 border-black font-mono text-[10px] font-black uppercase tracking-widest ${
                          demoPipelineJob?.status === 'done'
                            ? 'bg-emerald-400 text-black'
                            : 'bg-black text-white hover:bg-white hover:text-black'
                        } hover:shadow-[3px_3px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center justify-center gap-1.5 cursor-pointer`}
                        id={`btn-card-drivable-export-${track.id}`}
                      >
                        {pipelineBusy ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        <span>{demoPipelineJob?.status === 'done' ? 'Download Zero Note ZIP' : 'Export Zero Note ZIP'}</span>
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
          </div>

          {/* User Assistance / Calibration Tips */}
          <div className="bg-white border border-black/15 p-4 flex gap-3 items-start" id="recommendations-footer-banner">
            <Info className={`w-5 h-5 ${theme.themeText} shrink-0 mt-0.5`} />
            <div className="space-y-0.5">
              <h4 className="text-xs font-mono font-bold uppercase text-black">
                How the Music Calibration Syncs
              </h4>
              <p className="text-[10px] text-zinc-500 leading-relaxed font-mono uppercase">
                The synthesized tracks have been compiled as modular local waves. Each card generates matching chord sequences on-the-fly inside the Web Audio API based on the target BPM parameters.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
