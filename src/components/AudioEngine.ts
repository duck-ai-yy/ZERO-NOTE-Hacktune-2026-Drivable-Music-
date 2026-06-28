/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Track, TrackSynthesis } from '../types';

class GenerativeAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private currentTrack: Track | null = null;
  private volume: number = 0.7;
  private mediaElement: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;

  // Nodes
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;

  // Sequencer state
  private schedulerInterval: number | null = null;
  private currentStep: number = 0;
  private nextNoteTime: number = 0.0;
  private lookaheadMs: number = 25.0;
  private scheduleAheadTimeSec: number = 0.1;
  private stepDurationSec: number = 0.25; // 16th or 8th note duration

  // Dynamic visualizer callback
  private onBeatCallback: ((step: number) => void) | null = null;
  public analyser: AnalyserNode | null = null;

  constructor() {
    // Lazy initialize to avoid browser policies
  }

  public init() {
    if (this.ctx) return;

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) {
      console.warn("Web Audio API is not supported in this browser.");
      return;
    }

    this.ctx = new AudioContextClass();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;

    // Master Gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

    // Mellow Filter
    this.filterNode = this.ctx.createBiquadFilter();
    this.filterNode.type = 'lowpass';
    this.filterNode.frequency.setValueAtTime(800, this.ctx.currentTime); // Lowpass for warm feeling
    this.filterNode.Q.setValueAtTime(1, this.ctx.currentTime);

    // Delay/Echo Effect
    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.setValueAtTime(0.35, this.ctx.currentTime);
    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.setValueAtTime(0.35, this.ctx.currentTime);

    // Connections:
    // Instruments -> Filter -> Delay -> MasterGain -> Analyser -> Destination
    //               Filter -> MasterGain
    this.filterNode.connect(this.delayNode);
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode); // feedback loop

    this.filterNode.connect(this.masterGain);
    this.delayNode.connect(this.masterGain);

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.mediaElement) {
      this.mediaElement.volume = this.volume;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public setOnBeat(callback: (step: number) => void) {
    this.onBeatCallback = callback;
  }

  public play(track: Track) {
    this.init();
    if (!this.ctx) return;

    // If context is suspended (browser policy), resume it
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.currentTrack = track;
    this.isPlaying = true;

    if (track.audioUrl) {
      this.playAudioFile(track);
      return;
    }

    this.stopAudioFile();

    // Set filter cutoff depending on track energy
    const cutoff = 400 + track.energy * 1000; // 400Hz to 1400Hz
    this.filterNode?.frequency.setValueAtTime(cutoff, this.ctx.currentTime);

    // Calculate step duration based on BPM
    // We treat steps as 8th notes: BPM beats per minute. 1 beat = 60 / BPM seconds.
    // An 8th note step is 1/2 of a beat = 30 / BPM seconds.
    const bpm = track.synthesis.bpm || 80;
    this.stepDurationSec = 30 / bpm;

    // Reset sequencer
    this.currentStep = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;

    if (this.schedulerInterval) {
      clearInterval(this.schedulerInterval);
    }

    this.schedulerInterval = window.setInterval(() => {
      this.schedulerLoop();
    }, this.lookaheadMs);
  }

  public pause() {
    this.isPlaying = false;
    if (this.mediaElement) {
      this.mediaElement.pause();
    }
    if (this.schedulerInterval) {
      clearInterval(this.schedulerInterval);
      this.schedulerInterval = null;
    }
  }

  public togglePlay(track: Track) {
    if (this.isPlaying && this.currentTrack?.id === track.id) {
      this.pause();
    } else {
      this.play(track);
    }
    return this.isPlaying;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getCurrentTrack(): Track | null {
    return this.currentTrack;
  }

  private schedulerLoop() {
    if (!this.ctx || !this.isPlaying || !this.currentTrack) return;

    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTimeSec) {
      this.scheduleStep(this.currentStep, this.nextNoteTime);
      this.advanceStep();
    }
  }

  private playAudioFile(track: Track) {
    if (!this.ctx || !this.analyser) return;
    if (this.schedulerInterval) {
      clearInterval(this.schedulerInterval);
      this.schedulerInterval = null;
    }

    if (!this.mediaElement) {
      this.mediaElement = new Audio();
      this.mediaElement.loop = true;
      this.mediaElement.crossOrigin = "anonymous";
      this.mediaElement.volume = this.volume;
      this.mediaElement.addEventListener("ended", () => {
        this.isPlaying = false;
      });
      this.mediaSource = this.ctx.createMediaElementSource(this.mediaElement);
      this.mediaSource.connect(this.analyser);
    }

    if (this.mediaElement.src !== new URL(track.audioUrl, window.location.href).href) {
      this.mediaElement.src = track.audioUrl;
      this.mediaElement.load();
    }

    this.analyser.connect(this.ctx.destination);
    this.mediaElement.volume = this.volume;
    this.mediaElement.play().catch((error) => {
      console.warn("Audio file playback failed:", error);
      this.isPlaying = false;
    });
  }

  private stopAudioFile() {
    if (this.mediaElement) {
      this.mediaElement.pause();
      this.mediaElement.currentTime = 0;
    }
  }

  private advanceStep() {
    if (!this.ctx || !this.currentTrack) return;
    this.currentStep = (this.currentStep + 1) % 16;
    this.nextNoteTime += this.stepDurationSec;
  }

  // MIDI Note to Frequency converter
  private mtof(note: number): number {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  private getRootMidi(key: string): number {
    const keys: Record<string, number> = {
      'C': 60, 'C#': 61, 'Db': 61, 'D': 62, 'D#': 63, 'Eb': 63,
      'E': 64, 'F': 65, 'F#': 66, 'Gb': 66, 'G': 67, 'G#': 68,
      'Ab': 68, 'A': 69, 'A#': 70, 'Bb': 70, 'B': 71
    };
    // Extract pitch (letters)
    const match = key.match(/^([A-G][#b]?)/);
    const name = match ? match[1] : 'C';
    let base = keys[name] || 60;
    // Octave offset if key lists e.g. "Am", Am is minor so root is A
    // We adjust octave to comfortable bass/pad range
    return base - 12; // Transpose down 1 octave as default base
  }

  private getScaleOffsets(scale: string): number[] {
    switch (scale) {
      case 'minor':
      case 'synthwave':
        return [0, 2, 3, 5, 7, 8, 10, 12];
      case 'pentatonic':
        return [0, 2, 4, 7, 9, 12, 14, 16];
      case 'ambient':
        return [0, 2, 4, 7, 11, 12, 14, 19]; // Dreamy Major7ths
      case 'major':
      default:
        return [0, 2, 4, 5, 7, 9, 11, 12];
    }
  }

  private scheduleStep(step: number, time: number) {
    if (!this.ctx || !this.currentTrack) return;

    const synth = this.currentTrack.synthesis;
    const root = this.getRootMidi(synth.key);
    const scale = this.getScaleOffsets(synth.scale);

    // Call UI trigger if listening
    if (this.onBeatCallback) {
      // Sync trigger with visual beat on step
      setTimeout(() => {
        if (this.isPlaying && this.onBeatCallback) {
          this.onBeatCallback(step);
        }
      }, Math.max(0, (time - this.ctx.currentTime) * 1000));
    }

    // --- SCHEDULE PAD/CHORDS (every 8 steps, slow beautiful harmonies) ---
    if (step % 8 === 0) {
      const chordDegree = step === 0 ? 0 : step === 8 ? 5 : 3; // Chord progression offsets
      const chordOffsets = synth.scale === 'minor' 
        ? [0, 3, 7, 10] // m7 chord
        : [0, 4, 7, 11]; // maj7 chord

      chordOffsets.forEach((offset, idx) => {
        const midiNote = root + scale[(chordDegree + idx) % scale.length] + (idx > 1 ? 0 : -12);
        this.playPadNote(midiNote, time, this.stepDurationSec * 8.5, synth.synthType);
      });
    }

    // --- SCHEDULE BASSLINE (every beat or simple rhythm) ---
    if (synth.bassStyle !== 'none' && (step % 4 === 0 || (synth.bassStyle === 'pulse' && step % 2 === 0))) {
      // Root or 5th note
      const noteOffset = step % 8 === 0 ? 0 : 7;
      const midiNote = root - 12 + noteOffset; // Deep bass
      this.playBassNote(midiNote, time, this.stepDurationSec * 1.5);
    }

    // --- SCHEDULE MELODY (probabilistic lead notes) ---
    const playMelodyProb = synth.synthType === 'chiptune' ? 0.7 : 0.45;
    if (step % 2 === 0 && Math.random() < playMelodyProb) {
      // Choose melodic step note
      // Focus on pentatonic/ambient high notes
      const notesInScale = [0, 2, 4, 7, 9, 11, 12, 14, 16];
      const randomScaleIdx = Math.floor(Math.random() * notesInScale.length);
      const midiNote = root + 12 + notesInScale[randomScaleIdx]; // Octave higher lead
      
      const duration = this.stepDurationSec * (Math.random() > 0.6 ? 2.5 : 0.8);
      this.playLeadNote(midiNote, time, duration, synth.synthType);
    }

    // --- SCHEDULE DRUMS ---
    if (synth.drums !== 'none') {
      this.playDrumPattern(step, time, synth.drums);
    }
  }

  // 1. Play Soft Pad Chord Notes
  private playPadNote(note: number, time: number, duration: number, synthType: string) {
    if (!this.ctx || !this.filterNode) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    // Soft warm sound using Triangle or filtered Sawtooth
    osc.type = synthType === 'synthwave' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(this.mtof(note), time);

    // Fade-in envelope (ADSR style)
    const attack = 0.5;
    const release = 1.5;
    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(0.08, time + attack);
    gainNode.gain.setValueAtTime(0.08, time + duration - release);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    // Route: Osc -> PadGain -> FilterNode
    osc.connect(gainNode);
    gainNode.connect(this.filterNode);

    osc.start(time);
    osc.stop(time + duration);
  }

  // 2. Play Bass notes
  private playBassNote(note: number, time: number, duration: number) {
    if (!this.ctx || !this.filterNode) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    // Sine or Triangle for smooth low bass
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.mtof(note), time);

    // Warm envelope
    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(0.2, time + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gainNode);
    gainNode.connect(this.filterNode);

    osc.start(time);
    osc.stop(time + duration);
  }

  // 3. Play Lead notes
  private playLeadNote(note: number, time: number, duration: number, synthType: string) {
    if (!this.ctx || !this.filterNode) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    // Determine tone style
    if (synthType === 'piano' || synthType === 'rhodes') {
      // Rhodes/Piano: Sine + a tiny bit of Triangle
      osc.type = 'sine';
    } else if (synthType === 'chiptune') {
      osc.type = 'triangle'; // triangle/pulse lofi
    } else {
      osc.type = 'triangle';
    }

    osc.frequency.setValueAtTime(this.mtof(note), time);

    // Pluck style envelope: quick attack, medium decay
    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(synthType === 'chiptune' ? 0.05 : 0.08, time + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gainNode);
    // Connect to filter node
    gainNode.connect(this.filterNode);

    osc.start(time);
    osc.stop(time + duration);
  }

  // 4. Synthesize drums in real time (No audio files needed!)
  private playDrumPattern(step: number, time: number, drumStyle: string) {
    if (!this.ctx || !this.masterGain) return;

    const isLofi = drumStyle === 'lofi';
    const isSynth = drumStyle === 'synth';

    // Kick: Step 0, 8, and sometimes step 10
    if (step === 0 || step === 8 || (step === 10 && Math.random() > 0.5)) {
      this.playSyntheticKick(time, isLofi);
    }

    // Snare/Rim: Step 4, 12
    if (step === 4 || step === 12) {
      if (isLofi) {
        this.playSyntheticRimshot(time); // Rimshot is cleaner for lofi
      } else {
        this.playSyntheticSnare(time, isSynth);
      }
    }

    // Hi-hats: Play on eighth notes with dynamic velocity
    if (step % 2 === 0) {
      // Accent on beats
      const accent = step % 4 === 0 ? 0.04 : 0.02;
      this.playSyntheticHihat(time, accent + Math.random() * 0.01);
    }
  }

  // Synthetic Kick (frequency sweeps down fast)
  private playSyntheticKick(time: number, isLofi: boolean) {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'sine';
    // Frequency sweeps from 120Hz down to 40Hz
    osc.frequency.setValueAtTime(isLofi ? 100 : 150, time);
    osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.15);

    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(0.4, time + 0.005);
    gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    osc.connect(gainNode);
    gainNode.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.2);
  }

  // Synthetic Snare / White Noise Burst
  private playSyntheticSnare(time: number, isSynth: boolean) {
    if (!this.ctx || !this.masterGain) return;

    // Buffer of white noise
    const bufferSize = this.ctx.sampleRate * 0.2; // 200ms
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    // Filter to make snare crisp or punchy
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isSynth ? 1200 : 1000, time);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(0.12, time + 0.005);
    gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);

    noise.start(time);
    noise.stop(time + 0.2);
  }

  // Synthetic Rimshot (high-frequency bandpass click)
  private playSyntheticRimshot(time: number) {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(450, time);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1500, time);
    filter.Q.setValueAtTime(3, time);

    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(0.15, time + 0.002);
    gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.06);
  }

  // Synthetic Hi-hat (filtered short white noise burst)
  private playSyntheticHihat(time: number, volume: number) {
    if (!this.ctx || !this.masterGain) return;

    const bufferSize = this.ctx.sampleRate * 0.04; // 40ms
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7000, time); // Highpass above 7kHz for crisp sizzle

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(volume, time + 0.002);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, time + 0.035);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);

    noise.start(time);
    noise.stop(time + 0.04);
  }
}

export const audioEngine = new GenerativeAudioEngine();
export default audioEngine;
