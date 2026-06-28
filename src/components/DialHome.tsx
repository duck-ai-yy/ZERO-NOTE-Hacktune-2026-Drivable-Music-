/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Disc, Sliders, Play, User, RefreshCw, Send, Check, Heart, Camera } from 'lucide-react';
import { Track, MoodInput, UserTaste } from '../types';
import { MascotSvg, MASCOT_PROFILES, calculatePersonaMatches, getProfileTheme } from './MascotProfiles';

interface DialHomeProps {
  catalog: Track[];
  onGenerate: (input: MoodInput) => void;
  loading: boolean;
  isPlaying: boolean;
  currentTrack: Track | null;
  onPlayTrack: (track: Track) => void;
  history: Track[];
  activeProfileId: string;
  setActiveProfileId: (id: string) => void;
}

// Fixed set of high-contrast monochrome Unsplash images to match default tracks
const MONOCHROME_IMAGES = [
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1502657877623-f66bf489d236?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=300&q=80"
];

const ENGLISH_PRESETS = [
  { label: "Rainy Solitude", prompt: "Late night rain, sitting by a cafe window, feeling a deep, quiet melancholy" },
  { label: "Cyber Drive", prompt: "Midnight highway drive, warm neon lights, rhythmic synthesizer pulses" },
  { label: "Morning Cafe", prompt: "Warm golden sunlight, sipping hot latte, gentle acoustic guitar tunes" },
  { label: "Ethereal Void", prompt: "Deep zen state, floating in empty space, soft ambient pads with waves" },
  { label: "Autumn Solitude", prompt: "Walking over dry leaves, crisp woodsy breeze, nostalgic piano and string solo" },
  { label: "High-Energy Grind", prompt: "Productivity sprint, fast-paced electronic beats, industrial focus loop" }
];

const DEFAULT_DRIVING_PROMPT = "electric dance high energy driving latin pop";

// Flat Vector Cute Cartoon character with headphones
const CartoonMascot = () => (
  <div className="flex justify-center items-center w-36 h-36 md:w-40 md:h-40" id="cartoon-mascot">
    <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Headphone Band */}
      <path d="M 22 55 A 28 28 0 0 1 78 55" stroke="#000000" strokeWidth="5" strokeLinecap="round" />
      
      {/* Sweater / Shoulders */}
      <path d="M 28 85 C 28 72, 72 72, 72 85" stroke="#000000" strokeWidth="3.5" fill="#ffffff" />
      <path d="M 38 85 L 38 94 M 62 85 L 62 94" stroke="#000000" strokeWidth="2.5" />
      
      {/* Head */}
      <circle cx="50" cy="54" r="22" fill="#ffffff" stroke="#000000" strokeWidth="4" />
      
      {/* Flat Round Sunglasses for ultra-cool black & white cartoon feel */}
      <circle cx="39" cy="50" r="5.5" fill="#000000" />
      <circle cx="61" cy="50" r="5.5" fill="#000000" />
      <line x1="45" y1="50" x2="55" y2="50" stroke="#000000" strokeWidth="3" />
      
      {/* Happy Smile */}
      <path d="M 44 63 Q 50 67.5 56 63" stroke="#000000" strokeWidth="3" strokeLinecap="round" />
      
      {/* Cute blush line markings */}
      <line x1="28" y1="58" x2="31" y2="58" stroke="#000000" strokeWidth="2" />
      <line x1="69" y1="58" x2="72" y2="58" stroke="#000000" strokeWidth="2" />

      {/* Ear Cups */}
      <rect x="15" y="44" width="8" height="19" rx="4" fill="#000000" />
      <rect x="77" y="44" width="8" height="19" rx="4" fill="#000000" />
      
      {/* Minimalist Floating Sparks / Notes */}
      <path d="M 12 30 L 14 30 M 13 29 L 13 31" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M 88 34 Q 86 29 82 32" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
      <circle cx="82" cy="32" r="2" fill="#000000" />
    </svg>
  </div>
);

export default function DialHome({
  catalog,
  onGenerate,
  loading,
  isPlaying,
  currentTrack,
  onPlayTrack,
  history,
  activeProfileId,
  setActiveProfileId
}: DialHomeProps) {
  const activeProfile = MASCOT_PROFILES.find(p => p.id === activeProfileId) || MASCOT_PROFILES[0];
  const theme = getProfileTheme(activeProfile.color);

  const [mode, setMode] = useState<'natural' | 'seed' | 'taste'>('natural');
  const [naturalPrompt, setNaturalPrompt] = useState(DEFAULT_DRIVING_PROMPT);
  const [selectedSeeds, setSelectedSeeds] = useState<string[]>([]);
  const [taste, setTaste] = useState<UserTaste>({
    energy: 0.4,
    valence: 0.5,
    acousticness: 0.6,
    tempo: 80
  });

  const [isMascotModalOpen, setIsMascotModalOpen] = useState(false);
  const profileName = 'LATIN POP STAR';
  const profileSub = 'FUCHSIA FUEGO';
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);

  // New camera-scrolling-calibration states
  const [calibrationState, setCalibrationState] = useState<'idle' | 'camera_scanning' | 'roulette_scrolling' | 'calibrated'>(() => {
    return localStorage.getItem('aura_is_calibrated') === 'true' ? 'calibrated' : 'idle';
  });

  const [rouletteOffset, setRouletteOffset] = useState(0);
  const [rouletteItems, setRouletteItems] = useState<typeof MASCOT_PROFILES>([]);
  const [scannedResultProfile, setScannedResultProfile] = useState<typeof MASCOT_PROFILES[0] | null>(null);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Camera scanning effect
  useEffect(() => {
    if (calibrationState === 'camera_scanning') {
      let activeStream: MediaStream | null = null;
      
      navigator.mediaDevices.getUserMedia({ video: { width: 400, height: 400, facingMode: 'user' } })
        .then(stream => {
          activeStream = stream;
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.error("Camera access failed:", err);
          // Gracefully fallback to roulette directly
          setCalibrationState('roulette_scrolling');
        });

      // Scan for 3 seconds, then start rolling
      const timer = setTimeout(() => {
        if (activeStream) {
          activeStream.getTracks().forEach(track => track.stop());
        }
        setCalibrationState('roulette_scrolling');
      }, 3000);

      return () => {
        clearTimeout(timer);
        if (activeStream) {
          activeStream.getTracks().forEach(track => track.stop());
        }
      };
    }
  }, [calibrationState]);

  // Roulette scrolling effect
  useEffect(() => {
    if (calibrationState === 'roulette_scrolling') {
      // Build repeated elements to create rolling list effect
      const items = [
        ...MASCOT_PROFILES, 
        ...MASCOT_PROFILES, 
        ...MASCOT_PROFILES, 
        ...MASCOT_PROFILES, 
        ...MASCOT_PROFILES
      ];
      setRouletteItems(items);
      
      // Always target the Latin Pop Star profile!
      const chosenProfile = MASCOT_PROFILES.find(p => p.id === 'fuchsia-latinpop') || MASCOT_PROFILES[MASCOT_PROFILES.length - 1];
      setScannedResultProfile(chosenProfile);

      const targetProfileIndex = MASCOT_PROFILES.findIndex(p => p.id === chosenProfile.id);
      // Target index is situated in the 3rd copy (e.g. MASCOT_PROFILES.length * 2 + targetProfileIndex)
      const targetIndex = MASCOT_PROFILES.length * 2 + targetProfileIndex;
      
      // Setup initial spin translation far to the left
      setRouletteOffset(0);

      // Play tactical synthetic feedback click sounds using AudioContext
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const playTickSound = (frequency: number, duration: number, volume = 0.05) => {
        try {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
          gain.gain.setValueAtTime(volume, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + duration);
        } catch (e) {
          // ignore context errors
        }
      };

      // Set up a dynamic series of ticks that decelerates
      let elapsed = 0;
      let tickDelay = 60;
      const timers: number[] = [];

      const triggerTick = () => {
        if (elapsed >= 3000) return;
        
        // Slightly pitch down the tick sound over time
        const progress = elapsed / 3000;
        const pitch = 500 - progress * 200;
        playTickSound(pitch, 0.04, 0.04);
        
        // Decelerate exponentially
        tickDelay = 60 + (progress * progress * progress) * 450;
        elapsed += tickDelay;
        
        const nextTimer = window.setTimeout(triggerTick, tickDelay);
        timers.push(nextTimer);
      };

      triggerTick();

      // Triggers smooth movement slide right after mounting
      const startTimer = setTimeout(() => {
        const itemWidth = 96; // 80px card + 16px gap (gap-4 is 16px)
        const containerWidth = 384; // max-w-sm is 384px
        const finalOffset = -(targetIndex * itemWidth) + (containerWidth / 2) - (80 / 2);
        setRouletteOffset(finalOffset);
      }, 50);

      // Complete roulette roll after 3 seconds, select the winner, and transition to calibrated state!
      const finishTimer = setTimeout(() => {
        // play final success chime
        playTickSound(523.25, 0.1, 0.06); // C5
        setTimeout(() => playTickSound(659.25, 0.25, 0.06), 100); // E5

        setActiveProfileId(chosenProfile.id);
        localStorage.setItem('aura_is_calibrated', 'true');
        setCalibrationState('calibrated');
      }, 3050);

      return () => {
        clearTimeout(startTimer);
        clearTimeout(finishTimer);
        timers.forEach(t => clearTimeout(t));
        try {
          audioCtx.close();
        } catch (e) {}
      };
    }
  }, [calibrationState, setActiveProfileId]);

  const matchResults = calculatePersonaMatches(history);

  const handleSeedToggle = (id: string) => {
    setSelectedSeeds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setIsGeneratorOpen(false);
    onGenerate({
      mode,
      naturalPrompt: mode === 'natural' ? naturalPrompt : '',
      seedTrackIds: mode === 'seed' ? selectedSeeds : [],
      taste: mode === 'taste' ? taste : { energy: 0.5, valence: 0.5, acousticness: 0.5, tempo: 80 }
    });
  };

  // Build a repeating list of tracks with images for the infinite marquee
  const marqueeTracks = catalog.length > 0
    ? [...catalog, ...catalog, ...catalog, ...catalog]
    : [];

  return (
    <div className="relative w-full min-h-full bg-transparent flex flex-col justify-between py-4 px-4 md:px-12 select-none" id="dial-home-root">
      <button
        onClick={() => setIsMascotModalOpen(true)}
        className="absolute top-4 left-4 md:left-8 z-30 px-4 py-2.5 text-[9px] font-mono font-bold uppercase tracking-widest bg-white border border-black hover:bg-black hover:text-white transition-all duration-200 cursor-pointer active:scale-95"
      >
        Profiles
      </button>
      
      {/* MAIN CONTAINER: Responsive layout, centering the mascot and bottom scroller */}
      <div className="flex-1 w-full max-w-4xl mx-auto flex flex-col justify-center items-center py-2 gap-6" id="cover-layout-columns">
        
        {/* Centered Mascot Block with Interactive Face-Scan & Roulette Sequence */}
        <div className="w-full flex flex-col items-center justify-center py-6" id="mascot-centered-block">
          
          {calibrationState === 'idle' && (
            <div className="flex flex-col items-center justify-center py-4 shrink-0 animate-fade-in" id="row-top-mascot-idle">
              {/* Clickable grey character to prompt camera calibration */}
              <div 
                onClick={() => setCalibrationState('camera_scanning')}
                className="cursor-pointer group relative transition-all hover:scale-105 active:scale-95 duration-300 flex flex-col items-center justify-center"
                title="Click to activate aura detection!"
              >
                {/* Visual ripple beacon behind grey character to encourage clicking */}
                <div className="absolute inset-0 bg-zinc-400/20 rounded-full animate-ping pointer-events-none scale-75" />
                <MascotSvg profileId="featureless-grey" sizeClass="w-48 h-48 md:w-56 md:h-56 filter grayscale opacity-95 group-hover:opacity-100 transition-opacity" />
                
                {/* Floating click indicator */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/85 backdrop-blur-xs text-[10px] text-white font-mono uppercase tracking-widest px-3 py-1.5 opacity-100 group-hover:scale-105 transition-all whitespace-nowrap border border-white/20 shadow-lg flex items-center gap-1.5 rounded-none">
                  <Camera className="w-3.5 h-3.5 animate-pulse text-zinc-300" />
                  TAP TO ACTIVATE
                </div>
              </div>
              
              <div className="text-center mt-5" id="mascot-profile-text">
                <span className="text-xs font-mono tracking-[0.2em] uppercase text-zinc-500 font-bold block">
                  UNIDENTIFIED AURA
                </span>
                <span className="text-[10px] font-mono tracking-wider uppercase text-zinc-400 mt-1.5 block">
                  Click the character to scan face & calibrate persona
                </span>
              </div>
            </div>
          )}

          {calibrationState === 'camera_scanning' && (
            <div className="flex flex-col items-center justify-center py-4 shrink-0 animate-fade-in" id="row-top-mascot-scanning">
              {/* Camera Circular Window in exactly the same size as the Mascot */}
              <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-full overflow-hidden border-2 border-black bg-zinc-950 flex items-center justify-center shadow-lg">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className="w-full h-full object-cover rounded-full transform scale-x-[-1]" 
                />
                
                {/* Cyber Scanner Laser Lines */}
                <div className="absolute left-0 right-0 h-0.5 bg-emerald-400/80 shadow-[0_0_8px_#34d399] animate-bounce pointer-events-none z-10" />
                
                {/* Grid layout decoration overlay for premium sci-fi feel */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.05)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
                
                {/* Center scan scope outline */}
                <div className="absolute w-36 h-36 border border-emerald-500/20 rounded-full animate-pulse-slow pointer-events-none" />
                
                {/* Live scanner status overlay */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/90 text-[8px] text-emerald-400 font-mono tracking-widest px-2.5 py-1 whitespace-nowrap border border-emerald-500/20 uppercase flex items-center gap-1">
                  <RefreshCw className="w-2.5 h-2.5 animate-spin text-emerald-400" />
                  FACIAL SCAN IN PROGRESS
                </div>
              </div>

              <div className="text-center mt-5" id="mascot-profile-text">
                <span className="text-xs font-mono tracking-[0.2em] uppercase text-zinc-900 font-bold block animate-pulse">
                  SCANNING MUSIC EMOTIONS...
                </span>
                <span className="text-[10px] font-mono tracking-wider uppercase text-zinc-400 mt-1.5 block">
                  Keep your face centered to match your customized music character
                </span>
              </div>
            </div>
          )}

          {calibrationState === 'roulette_scrolling' && (
            <div className="flex flex-col items-center justify-center py-4 shrink-0 animate-fade-in" id="row-top-mascot-scrolling">
              
              {/* Roulette Horizontal Strip Container */}
              <div className="w-full max-w-xs h-28 overflow-hidden border-2 border-black bg-zinc-50 relative flex items-center shadow-inner" id="roulette-strip-container" style={{ width: '320px' }}>
                
                {/* Vertical needle center bracket to select target */}
                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 bg-rose-500/80 z-20 pointer-events-none flex items-center justify-center">
                  <div className="absolute top-0 w-3 h-3 bg-rose-500 rotate-45 -translate-y-1.5" />
                  <div className="absolute bottom-0 w-3 h-3 bg-rose-500 rotate-45 translate-y-1.5" />
                  {/* Surrounding brackets targeting the center space */}
                  <div className="absolute w-[84px] h-24 border-2 border-rose-500/40 pointer-events-none" />
                </div>

                {/* Left/Right blur vignettes */}
                <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-zinc-50 to-transparent z-10 pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-zinc-50 to-transparent z-10 pointer-events-none" />

                {/* Sliding Strip track */}
                <div 
                  className="flex gap-4 items-center pl-4 transition-transform duration-[3000ms] ease-[cubic-bezier(0.15,0.85,0.25,1)]"
                  style={{ transform: `translateX(${rouletteOffset}px)` }}
                >
                  {rouletteItems.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="w-20 flex flex-col items-center justify-center shrink-0"
                      style={{ width: '80px' }}
                    >
                      <div className="p-1 bg-white border border-black/10 shadow-xs">
                        <MascotSvg profileId={item.id} sizeClass="w-14 h-14" />
                      </div>
                      <span className="text-[7.5px] font-mono uppercase mt-1 text-zinc-500 truncate w-full text-center tracking-tighter">
                        {item.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-center mt-5" id="mascot-profile-text">
                <span className="text-xs font-mono tracking-[0.2em] uppercase text-zinc-900 font-bold block">
                  SYNCHRONIZING EMOTIONAL CHANNELS
                </span>
                <span className="text-[10px] font-mono tracking-wider uppercase text-zinc-400 mt-1.5 block animate-pulse">
                  Rotating personality profiles to find matching frequency...
                </span>
              </div>
            </div>
          )}

          {calibrationState === 'calibrated' && (
            <div className="flex flex-col items-center justify-center py-4 shrink-0" id="row-top-mascot-calibrated">
              {/* Fade-in responsive calibrated layout */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                className="flex flex-col items-center justify-center"
              >
                <div 
                  onClick={() => setIsMascotModalOpen(true)}
                  className="cursor-pointer group relative transition-transform hover:scale-105 active:scale-95 duration-300"
                  title="Click to view music personality profiles!"
                >
                  {/* Beautiful radiating background ring glow match theme color */}
                  <div className={`absolute inset-0 rounded-full animate-pulse pointer-events-none opacity-25 filter blur-lg ${theme.bgColor}`} />
                  <MascotSvg profileId={activeProfileId} sizeClass="w-48 h-48 md:w-56 md:h-56" />
                  
                  {/* Interactive micro-tooltip overlay */}
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-black text-[8px] text-white font-mono uppercase tracking-widest px-2.5 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    TAP TO SYNC PERSONA
                  </div>
                </div>
                
                <div className="text-center mt-4" id="mascot-profile-text">
                  <span className="text-xs font-mono tracking-[0.2em] uppercase text-zinc-900 font-bold">
                    {profileName}
                  </span>
                  <span className="mx-2 text-zinc-300">|</span>
                  <span className={`text-xs font-mono tracking-wider uppercase ${theme.themeText} font-bold`}>
                    {profileSub}
                  </span>
                </div>

                <div className="w-full max-w-xl mt-6" id="homepage-zero-note-prompt">
                  <label className="block text-[9px] font-mono font-black uppercase tracking-[0.22em] text-zinc-500 mb-2">
                    Describe Your Driving Sound
                  </label>
                  <textarea
                    value={naturalPrompt}
                    onChange={(e) => setNaturalPrompt(e.target.value)}
                    placeholder={DEFAULT_DRIVING_PROMPT}
                    rows={2}
                    className="w-full min-h-[78px] resize-none border-2 border-black bg-white px-4 py-3 text-xs md:text-sm font-mono text-black outline-none focus:shadow-[4px_4px_0px_#000000] focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all"
                  />
                </div>

                {/* Direct recommendation action row with a beautiful primary highlight button */}
                <div className="mt-4 flex flex-col sm:flex-row gap-3.5 justify-center items-center" id="mascot-action-buttons">
                  
                  {/* Primary Recommendation Trigger Button */}
                  <button
                    onClick={() => {
                      onGenerate({
                        mode: 'natural',
                        naturalPrompt: naturalPrompt.trim() || DEFAULT_DRIVING_PROMPT,
                        seedTrackIds: [],
                        taste: {
                          energy: activeProfile.targetEnergy,
                          valence: activeProfile.targetValence,
                          acousticness: 0.5,
                          tempo: activeProfile.targetBpm
                        }
                      });
                    }}
                    className={`px-6 py-3.5 text-[10px] font-mono font-bold uppercase tracking-widest ${theme.themeBg} ${theme.themeBgHover} text-white border-2 border-black hover:shadow-[4px_4px_0px_#000000] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer shadow-sm active:translate-x-0 active:translate-y-0 flex items-center gap-1.5`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-white animate-pulse" />
                    Generate Zero Note Mix
                  </button>

                  <div className="flex gap-2">
                    {/* Clear/Reset button to scanning sequence */}
                    <button
                      onClick={() => {
                        localStorage.removeItem('aura_is_calibrated');
                        setCalibrationState('idle');
                      }}
                      className="px-3 py-3 text-[9px] font-mono font-bold uppercase text-zinc-400 hover:text-rose-600 hover:border-rose-600 transition-all duration-200 cursor-pointer border border-zinc-200 bg-white"
                      title="Re-scan face to synchronize a new mood profile!"
                    >
                      Re-Scan
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}

        </div>

        {/* ROW 3: Automatically scrolling square album covers */}
        <div className="w-full mt-2 py-2 border-t border-b border-zinc-100 overflow-hidden relative select-none shrink-0" id="row-bottom-scroller">
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
          
          <motion.div 
            className="flex gap-3 w-max"
            animate={{ x: [0, -1200] }}
            transition={{
              ease: "linear",
              duration: 35,
              repeat: Infinity,
              repeatType: "loop"
            }}
          >
            {marqueeTracks.map((track, i) => {
              const imageIndex = i % MONOCHROME_IMAGES.length;
              const imageUrl = MONOCHROME_IMAGES[imageIndex];
              const isCurrent = currentTrack?.id === track.id;

              return (
                <div
                  key={`${track.id}-${i}`}
                  onClick={() => onPlayTrack(track)}
                  className={`group relative w-20 h-20 md:w-24 md:h-24 shrink-0 bg-zinc-50 border cursor-pointer overflow-hidden transition-all ${
                    isCurrent ? `border-2 ${theme.themeBorder} ring-1 ${theme.themeRing}` : 'border-zinc-300 hover:border-black'
                  }`}
                >
                  {/* Grayscale photography fill */}
                  <img
                    src={imageUrl}
                    alt={track.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover filter grayscale contrast-110 hover:contrast-125 transition-all duration-300"
                  />
                  
                  {/* Dark flat cover overlay with details in English */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-1.5">
                    <p className="text-[8px] font-mono font-bold text-white leading-tight truncate">
                      {track.title}
                    </p>
                    <p className="text-[7px] font-mono text-zinc-300 truncate mt-0.5">
                      {track.artist}
                    </p>
                  </div>

                  {/* Micro active play indicator */}
                  {isCurrent && isPlaying && (
                    <div className="absolute top-1 right-1 bg-black text-white p-1 text-[7px] font-mono font-bold uppercase tracking-widest scale-90">
                      PLAYING
                    </div>
                  )}
                </div>
              );
            })}
          </motion.div>
        </div>

      </div>

      {/* Decorative credit lines (fully simplified/no decorative slop text) */}
      <div className="w-full flex justify-between items-center text-[8px] font-mono text-zinc-400 mt-2 shrink-0 border-t border-zinc-100 pt-1" id="home-footer-decorative">
        <span>AURA ENGINE v1.2</span>
        <span>LISTENER MATCH MODE ENABLED</span>
        <span>GALLERY STUDIO PROJECT</span>
      </div>

      {/* 8 Music-Taste Mascots Persona Sync Modal */}
      <AnimatePresence>
        {isMascotModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 md:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto" id="mascot-sync-modal">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="w-full max-w-4xl bg-white border-2 border-black p-4 md:p-6 my-auto flex flex-col max-h-[92vh] overflow-hidden rounded-none shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center border-b-2 border-black pb-3 mb-4" id="mascot-modal-header">
                <div>
                  <h2 className="text-sm font-bold font-mono text-black uppercase tracking-widest flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500 animate-spin duration-3000" />
                    AURA PERSONALITY SYNC SYSTEM
                  </h2>
                  <p className="text-[9px] font-mono text-zinc-400 uppercase mt-0.5 tracking-wider">
                    Music taste profile matching engine
                  </p>
                </div>
                <button
                  onClick={() => setIsMascotModalOpen(false)}
                  className="px-2.5 py-1 text-[9px] font-mono font-bold uppercase border border-black bg-black text-white hover:bg-white hover:text-black transition-all cursor-pointer"
                >
                  Close [ESC]
                </button>
              </div>

              {/* Scrolling Content Container */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-4 text-xs select-text">
                
                {/* How it works info console */}
                <div className="p-3 bg-zinc-50 border border-zinc-200 font-mono text-[9px] leading-relaxed text-zinc-600 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="max-w-2xl">
                    <span className="font-bold text-black uppercase">NEURAL COMPATIBILITY PIPELINE:</span> Our matching algorithm analyzes the <strong>BPM tempo</strong>, <strong>emotional valence</strong>, <strong>acoustic energy</strong>, and <strong>synthesis oscillators</strong> of tracks you play to dynamically update your match rating with all 8 musical personas.
                  </div>
                  {history.length > 0 && (
                    <button
                      onClick={() => {
                        // Find the best matched profile
                        const best = matchResults.find(r => r.isBestMatch);
                        if (best) {
                          setActiveProfileId(best.profileId);
                        }
                      }}
                      className="shrink-0 bg-black text-white hover:bg-zinc-800 px-3 py-1.5 uppercase font-bold tracking-wider text-[8px] border border-black transition-all"
                    >
                      Sync with AI Auto-Match
                    </button>
                  )}
                </div>

                {/* 8 Mascots Bento Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
                  {MASCOT_PROFILES.map(profile => {
                    const matchRes = matchResults.find(r => r.profileId === profile.id) || { score: 50, isBestMatch: false, reason: "" };
                    const isActive = activeProfileId === profile.id;
                    
                    return (
                      <div
                        key={profile.id}
                        className={`relative border-2 p-3 flex flex-col justify-between transition-all ${
                          isActive 
                            ? 'border-black ring-1 ring-black bg-zinc-50/50' 
                            : 'border-zinc-200 hover:border-zinc-400 bg-white'
                        }`}
                      >
                        {/* Active Badge */}
                        {isActive && (
                          <div className="absolute top-2 right-2 bg-black text-white text-[7px] font-mono uppercase px-1.5 py-0.5 tracking-wider z-10">
                            ACTIVE
                          </div>
                        )}

                        {/* Best Match Badge */}
                        {matchRes.isBestMatch && (
                          <div className="absolute top-2 left-2 bg-amber-400 border border-black text-black text-[7px] font-mono font-bold uppercase px-1.5 py-0.5 tracking-wider z-10 animate-pulse">
                            AI BEST MATCH ★
                          </div>
                        )}

                        {/* Mascot Visual Frame */}
                        <div className={`w-full py-2 flex items-center justify-center border border-zinc-100 ${profile.bgColor} mb-2.5`}>
                          <MascotSvg profileId={profile.id} sizeClass="w-24 h-24" />
                        </div>

                        {/* Title Info */}
                        <div className="space-y-1">
                          <h3 className="font-bold font-mono text-[10px] text-zinc-900 uppercase tracking-wider">
                            {profile.name}
                          </h3>
                          <div className="text-[8px] font-mono text-zinc-400 uppercase tracking-widest">
                            {profile.subName}
                          </div>
                          
                          {/* Live Match Meter */}
                          <div className="pt-2 pb-1.5">
                            <div className="flex justify-between items-center text-[9px] font-mono mb-0.5">
                              <span className="text-zinc-500">COMPATIBILITY</span>
                              <span className={`font-bold ${matchRes.isBestMatch ? 'text-amber-600' : 'text-zinc-800'}`}>
                                {matchRes.score}%
                              </span>
                            </div>
                            <div className="w-full bg-zinc-100 h-1.5 border border-zinc-200">
                              <div 
                                className={`h-full transition-all duration-500 ${
                                  matchRes.isBestMatch 
                                    ? 'bg-amber-400' 
                                    : isActive 
                                      ? 'bg-zinc-800' 
                                      : 'bg-zinc-400'
                                }`}
                                style={{ width: `${matchRes.score}%` }}
                              />
                            </div>
                          </div>

                          <p className="text-[9px] leading-relaxed text-zinc-500 font-sans min-h-[50px]">
                            {profile.description}
                          </p>

                          {/* Genre Tags */}
                          <div className="flex flex-wrap gap-1 pt-2">
                            {profile.genres.map(g => (
                              <span key={g} className="text-[7px] font-mono bg-zinc-100 text-zinc-600 px-1 py-0.5 uppercase">
                                {g}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Adopt Button */}
                        <div className="mt-4">
                          <button
                            onClick={() => setActiveProfileId(profile.id)}
                            className={`w-full py-1.5 text-[8px] font-mono font-bold uppercase transition-all border ${
                              isActive 
                                ? 'bg-black border-black text-white cursor-default' 
                                : 'bg-white border-zinc-300 hover:border-black text-zinc-800 hover:text-black cursor-pointer'
                            }`}
                            disabled={isActive}
                          >
                            {isActive ? 'CURRENT PERSONA' : 'ADOPT PERSONA'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Footprint Terminal */}
                <div className="border border-black p-3 bg-zinc-50" id="footprint-terminal">
                  <div className="flex justify-between items-center border-b border-zinc-200 pb-1.5 mb-2">
                    <h4 className="text-[9px] font-bold font-mono text-black uppercase tracking-widest flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      AUDITORY FOOTPRINT TERMINAL
                    </h4>
                    <span className="text-[7px] font-mono text-zinc-400 uppercase">
                      ACTIVE FOOTPRINTS: {history.length} / 30
                    </span>
                  </div>

                  {history.length === 0 ? (
                    <div className="text-center py-6 text-zinc-400 font-mono text-[9px]">
                      [TERMINAL EMPTY] NO AUDITORY FOOTPRINT REGISTERED YET.
                      <br />
                      PLAY ANY SONG FROM THE BOTTOM ROTATING SCROLLER TO FEED THE NEURAL MODEL.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="grid grid-cols-12 gap-1 text-[8px] font-mono text-zinc-400 uppercase border-b border-zinc-100 pb-0.5">
                        <div className="col-span-5">Track Title / Artist</div>
                        <div className="col-span-2">Synthesis Wave</div>
                        <div className="col-span-1 text-center">BPM</div>
                        <div className="col-span-2 text-center">Energy</div>
                        <div className="col-span-2 text-center">Valence</div>
                      </div>
                      
                      {history.slice(0, 5).map((track, idx) => (
                        <div key={`${track.id}-${idx}`} className="grid grid-cols-12 gap-1 text-[8px] font-mono text-zinc-700 hover:text-black py-0.5">
                          <div className="col-span-5 truncate font-semibold">
                            {track.title} <span className="text-[7px] text-zinc-400 font-normal">by {track.artist}</span>
                          </div>
                          <div className="col-span-2 truncate uppercase text-zinc-500">
                            {track.synthesis?.synthType || 'PAD'} ({track.synthesis?.scale || 'MINOR'})
                          </div>
                          <div className="col-span-1 text-center text-zinc-600 font-bold">
                            {track.synthesis?.bpm || 80}
                          </div>
                          <div className="col-span-2 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <span className="text-zinc-500">{Math.round((track.energy ?? 0.5) * 100)}%</span>
                              <div className="w-8 bg-zinc-200 h-1 hidden sm:block">
                                <div className="bg-zinc-600 h-full" style={{ width: `${(track.energy ?? 0.5) * 100}%` }} />
                              </div>
                            </div>
                          </div>
                          <div className="col-span-2 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <span className="text-zinc-500">{Math.round((track.valence ?? 0.5) * 100)}%</span>
                              <div className="w-8 bg-zinc-200 h-1 hidden sm:block">
                                <div className="bg-zinc-600 h-full" style={{ width: `${(track.valence ?? 0.5) * 100}%` }} />
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {history.length > 5 && (
                        <div className="text-[7px] text-zinc-400 text-right italic pt-1 font-mono">
                          + {history.length - 5} older footprints archived in local cache.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Generator Modal Dialog Popup */}
      <AnimatePresence>
        {isGeneratorOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs" id="aura-generator-modal">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white border-2 border-black p-5 rounded-none shadow-2xl relative"
            >
              {/* Close Button */}
              <button 
                onClick={() => setIsGeneratorOpen(false)}
                className="absolute top-3 right-3 text-zinc-400 hover:text-black font-mono text-xs cursor-pointer"
              >
                ✕ CLOSE
              </button>

              <h3 className="text-xs font-bold font-mono text-black uppercase tracking-widest mb-4 border-b border-black pb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                AURA DIALOGUE CONSOLE
              </h3>

              {/* Flat Navigation Tabs inside the Box */}
              <div className="flex border-b border-black/10 pb-2.5 mb-4 justify-between items-center" id="dialogue-tabs">
                <div className="flex gap-1.5">
                  {(['natural', 'seed', 'taste'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className={`px-3 py-1 text-[9px] font-mono uppercase transition-all tracking-wider border ${
                        mode === m 
                          ? `${theme.themeBg} ${theme.themeBorder} text-white font-semibold` 
                          : 'bg-white/40 border-black/10 text-zinc-600 hover:bg-white/80 hover:border-black/25'
                      }`}
                    >
                      {m === 'natural' ? 'Prompt' : m === 'seed' ? 'Seeds' : 'Sliders'}
                    </button>
                  ))}
                </div>
                <div className="text-[9px] font-mono text-zinc-400 tracking-widest uppercase hidden sm:block">
                  AURA DIALOGUE
                </div>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSubmit} id="generation-form-redesign" className="space-y-4">
                <AnimatePresence mode="wait">
                  {mode === 'natural' && (
                    <motion.div
                      key="natural"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.1 }}
                      className="space-y-3"
                    >
                      <div className="relative">
                        <textarea
                          value={naturalPrompt}
                          onChange={(e) => setNaturalPrompt(e.target.value)}
                          placeholder="Enter your current mood: e.g. 'A late-night rain storm is tapping on my window, thoughts wandering...'"
                          className={`w-full h-24 px-3 py-2 text-xs bg-zinc-50 border border-black/10 rounded-none focus:outline-none focus:bg-white focus:border-black/30 focus:ring-1 focus:${theme.themeRing} resize-none placeholder-zinc-400 font-mono leading-relaxed transition-all`}
                          id="natural-prompt-textarea"
                        />
                        <div className="absolute bottom-1.5 right-2 text-[8px] font-mono text-zinc-300">
                          {naturalPrompt.length} chars
                        </div>
                      </div>

                      {/* Preset quick chips in English */}
                      <div className="space-y-1.5" id="preset-chips">
                        <div className="text-[8px] font-mono text-zinc-400 uppercase tracking-wider">
                          Or select a predefined mood state:
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {ENGLISH_PRESETS.map((preset, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setNaturalPrompt(preset.prompt)}
                              className="px-2 py-0.5 text-[8.5px] font-mono bg-zinc-50 border border-black/10 text-zinc-600 hover:bg-black hover:text-white hover:border-black transition-all cursor-pointer"
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {mode === 'seed' && (
                    <motion.div
                      key="seed"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.1 }}
                      className="space-y-2"
                    >
                      <div className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider">
                        Select 1 to 3 seed tracks to guide recommendations:
                      </div>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-[160px] overflow-y-auto pr-1">
                        {catalog.map((track) => {
                          const selected = selectedSeeds.includes(track.id);
                          return (
                            <button
                              key={track.id}
                              type="button"
                              onClick={() => handleSeedToggle(track.id)}
                              className={`flex items-center gap-1.5 p-1.5 border text-left cursor-pointer transition-all rounded-none ${
                                selected
                                  ? `${theme.themeBg} ${theme.themeBorder} text-white font-semibold shadow-xs`
                                  : 'bg-zinc-50 text-zinc-700 border-black/10 hover:bg-white hover:border-black/25'
                              }`}
                            >
                              <div className={`w-3 h-3 rounded-none flex items-center justify-center border ${
                                selected ? 'border-white bg-white' : 'border-black/15 bg-white'
                              }`}>
                                {selected && <Check className="w-2.5 h-2.5 text-black stroke-[3]" />}
                              </div>
                              <div className="truncate flex-1 font-mono text-[9px]">
                                <p className="font-bold truncate leading-none">{track.title}</p>
                                <p className={`text-[8px] truncate mt-0.5 ${selected ? 'text-white/60' : 'text-zinc-400'}`}>
                                  {track.artist}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {mode === 'taste' && (
                    <motion.div
                      key="taste"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.1 }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-50 p-3.5 border border-black/10"
                    >
                      {/* Energy */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] text-zinc-500 font-mono">
                          <span>ENERGY LEVEL</span>
                          <span className="font-bold text-black">{(taste.energy * 100).toFixed(0)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={taste.energy}
                          onChange={(e) => setTaste(prev => ({ ...prev, energy: parseFloat(e.target.value) }))}
                          className={`w-full ${theme.themeAccent} h-1 bg-zinc-200 appearance-none cursor-pointer`}
                        />
                      </div>

                      {/* Valence */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] text-zinc-500 font-mono">
                          <span>VALENCE COLOR</span>
                          <span className="font-bold text-black">{(taste.valence * 100).toFixed(0)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={taste.valence}
                          onChange={(e) => setTaste(prev => ({ ...prev, valence: parseFloat(e.target.value) }))}
                          className={`w-full ${theme.themeAccent} h-1 bg-zinc-200 appearance-none cursor-pointer`}
                        />
                      </div>

                      {/* Acousticness */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] text-zinc-500 font-mono">
                          <span>ACOUSTIC BLEND</span>
                          <span className="font-bold text-black">{(taste.acousticness * 100).toFixed(0)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={taste.acousticness}
                          onChange={(e) => setTaste(prev => ({ ...prev, acousticness: parseFloat(e.target.value) }))}
                          className={`w-full ${theme.themeAccent} h-1 bg-zinc-200 appearance-none cursor-pointer`}
                        />
                      </div>

                      {/* Tempo */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] text-zinc-500 font-mono">
                          <span>SONIC TEMPO</span>
                          <span className="font-bold text-black">{taste.tempo} BPM</span>
                        </div>
                        <input
                          type="range"
                          min="60"
                          max="140"
                          step="5"
                          value={taste.tempo}
                          onChange={(e) => setTaste(prev => ({ ...prev, tempo: parseInt(e.target.value) }))}
                          className={`w-full ${theme.themeAccent} h-1 bg-zinc-200 appearance-none cursor-pointer`}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit Action Row */}
                <div className="flex items-center justify-end pt-3 border-t border-black mt-2" id="btn-submit-row">
                  <button
                    type="submit"
                    disabled={loading || (mode === 'natural' && !naturalPrompt.trim()) || (mode === 'seed' && selectedSeeds.length === 0)}
                    className={`w-full px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest transition-all border ${
                      loading
                        ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed border-zinc-200'
                        : `${theme.themeBg} ${theme.themeBgHover} text-white border-black hover:scale-[1.01] active:scale-[0.99] cursor-pointer`
                    }`}
                    id="btn-generate-recommendations"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-1.5">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        Preparing Zero Note Mix...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-1.5">
                        <Send className="w-3 h-3" />
                        Generate Zero Note Mix
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
