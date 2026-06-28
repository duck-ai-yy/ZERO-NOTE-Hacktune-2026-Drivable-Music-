/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RefreshCw } from 'lucide-react';
import { Track, MoodInput, DemoPipelineJob } from './types';
import DialHome from './components/DialHome';
import KnowledgeGraph from './components/KnowledgeGraph';
import MusicPlayer from './components/MusicPlayer';
import audioEngine from './components/AudioEngine';
import { MASCOT_PROFILES, getProfileTheme, MascotSvg } from './components/MascotProfiles';
import { FALLBACK_CATALOG, generateLocalRecommendations } from './fallbackCatalog';

export default function App() {
  const [catalog, setCatalog] = useState<Track[]>([]);
  const [currentView, setCurrentView] = useState<'home' | 'graph'>('home');
  
  // Recommendations state
  const [recommendedTracks, setRecommendedTracks] = useState<Track[]>([]);
  const [moodDetected, setMoodDetected] = useState('');
  const [explanation, setExplanation] = useState('');
  const [demoPipelineJob, setDemoPipelineJob] = useState<DemoPipelineJob | null>(null);
  
  // Audio state
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Music taste profile states (persisted via localStorage)
  const [history, setHistory] = useState<Track[]>(() => {
    try {
      const stored = localStorage.getItem('zero_note_listening_history') || localStorage.getItem('aura_listening_history');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    return localStorage.getItem('zero_note_active_profile_id') || localStorage.getItem('aura_active_profile_id') || 'fuchsia-latinpop';
  });

  const activeProfile = MASCOT_PROFILES.find(p => p.id === activeProfileId) || MASCOT_PROFILES[0];
  const theme = getProfileTheme(activeProfile.color);

  const recordPlay = (track: Track) => {
    setHistory(prev => {
      const filtered = prev.filter(t => t.id !== track.id);
      const updated = [track, ...filtered].slice(0, 30);
      try {
        localStorage.setItem('zero_note_listening_history', JSON.stringify(updated));
      } catch (e) {
        console.warn("localStorage save failed:", e);
      }
      return updated;
    });
  };

  const handleSetActiveProfileId = (id: string) => {
    setActiveProfileId(id);
    try {
      localStorage.setItem('zero_note_active_profile_id', id);
    } catch (e) {
      console.warn("localStorage save failed:", e);
    }
  };

  // Loading & UX states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Fetch default catalog on mount with robust retry & fallback
  useEffect(() => {
    const fetchCatalog = async (retries = 3, delay = 500) => {
      try {
        const res = await fetch('/api/catalog');
        if (!res.ok) throw new Error('Failed to load default tracks');
        const data = await res.json();
        setCatalog(data);
        setError(null); // Clear any previous error if it succeeds
        
        // Load first track as default buffer
        if (data.length > 0) {
          setCurrentTrack(data[0]);
        }
      } catch (err: any) {
        console.warn(`Fetch catalog failed. Retries left: ${retries}`, err);
        if (retries > 0) {
          setTimeout(() => {
            fetchCatalog(retries - 1, delay * 1.5);
          }, delay);
        } else {
          console.log("Loading fallback local catalog data to ensure absolute reliability");
          setCatalog(FALLBACK_CATALOG);
          if (FALLBACK_CATALOG.length > 0) {
            setCurrentTrack(FALLBACK_CATALOG[0]);
          }
          // Do not block the app with a fatal error banner, fallback is active!
          setError(null);
        }
      }
    };

    fetchCatalog();
  }, []);

  // Sync isPlaying state changes from audioEngine (e.g. if autoplay transitions)
  useEffect(() => {
    const interval = setInterval(() => {
      const activeState = audioEngine.getIsPlaying();
      if (activeState !== isPlaying) {
        setIsPlaying(activeState);
      }
    }, 300);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // 2. Playback handlers
  const handlePlayTrack = (track: Track) => {
    const nextPlayState = audioEngine.togglePlay(track);
    setCurrentTrack(track);
    setIsPlaying(nextPlayState);
    if (nextPlayState) {
      recordPlay(track);
    }
  };

  const handleTogglePlay = () => {
    if (!currentTrack) return;
    const nextPlayState = audioEngine.togglePlay(currentTrack);
    setIsPlaying(nextPlayState);
    if (nextPlayState) {
      recordPlay(currentTrack);
    }
  };

  // Get active song sequence depending on current view (Catalog on home, recommended on graph)
  const getActiveSequence = (): Track[] => {
    return currentView === 'graph' ? recommendedTracks : catalog;
  };

  const handleNextTrack = () => {
    const seq = getActiveSequence();
    if (seq.length === 0 || !currentTrack) return;

    const currentIndex = seq.findIndex(t => t.id === currentTrack.id);
    const nextIndex = (currentIndex + 1) % seq.length;
    const nextTrack = seq[nextIndex];
    
    // Auto start play
    audioEngine.play(nextTrack);
    setCurrentTrack(nextTrack);
    setIsPlaying(true);
    recordPlay(nextTrack);
  };

  const handlePrevTrack = () => {
    const seq = getActiveSequence();
    if (seq.length === 0 || !currentTrack) return;

    const currentIndex = seq.findIndex(t => t.id === currentTrack.id);
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) prevIndex = seq.length - 1;
    const prevTrack = seq[prevIndex];

    audioEngine.play(prevTrack);
    setCurrentTrack(prevTrack);
    setIsPlaying(true);
    recordPlay(prevTrack);
  };

  // 3. AI Recommendation trigger
  const handleGenerateRecommendations = async (input: MoodInput) => {
    setLoading(true);
    setError(null);
    setDemoPipelineJob(null);
    const startTime = Date.now();

    try {
      let data;
      try {
        const res = await fetch('/api/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input)
        });

        if (!res.ok) {
          throw new Error('Server busy, failed to generate Zero Note map.');
        }

        data = await res.json();
      } catch (fetchErr) {
        console.warn("Server recommendation fetch failed. Generating recommendations locally.", fetchErr);
        data = generateLocalRecommendations(input);
      }

      // Enforce a minimum delay of 2.5 seconds (2500ms) for the cute dancing loading animation
      const elapsed = Date.now() - startTime;
      if (elapsed < 2500) {
        await new Promise(resolve => setTimeout(resolve, 2500 - elapsed));
      }

      if (data && data.tracks && data.tracks.length > 0) {
        setRecommendedTracks(data.tracks);
        setMoodDetected(data.moodDetected || 'Personal Drive Mix');
        setExplanation(data.explanation || 'Custom Zero Note music system');
        
        // Transition views
        setCurrentView('graph');

        // Autoplay highest relevance song in the graph for delightful UX!
        // We find the song with max relevance
        const highestMatch = [...data.tracks].sort((a, b) => b.relevance - a.relevance)[0];
        if (highestMatch) {
          setTimeout(() => {
            audioEngine.play(highestMatch);
            setCurrentTrack(highestMatch);
            setIsPlaying(true);
            recordPlay(highestMatch);
          }, 800); // delay slightly for a beautiful transition
        }
      } else {
        throw new Error('No valid recommendations returned.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to generate recommendations');
    } finally {
      setLoading(false);
    }
  };

  const handleStartDemoPipeline = async () => {
    try {
      setError(null);
      const res = await fetch('/api/demo-pipeline/start', { method: 'POST' });
      if (!res.ok) throw new Error('Failed to start Zero Note package pipeline.');
      const job: DemoPipelineJob = await res.json();
      setDemoPipelineJob(job);
    } catch (err: any) {
      setError(err.message || 'Failed to start Zero Note package pipeline');
    }
  };

  useEffect(() => {
    if (!demoPipelineJob || demoPipelineJob.status === 'done' || demoPipelineJob.status === 'error') return;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/demo-pipeline/${demoPipelineJob.id}`);
        if (!res.ok) throw new Error('Failed to refresh Zero Note package status.');
        const nextJob: DemoPipelineJob = await res.json();
        setDemoPipelineJob(nextJob);
      } catch (err: any) {
        setError(err.message || 'Failed to refresh Zero Note package status');
      }
    }, 650);

    return () => clearTimeout(timer);
  }, [demoPipelineJob]);

  return (
    <div className={`relative w-full h-screen max-h-screen ${theme.bgColor} transition-colors duration-500 flex flex-col justify-between overflow-hidden`} id="app-root">
      <div
        className="fixed top-4 right-4 md:top-6 md:right-8 z-[70] flex items-center gap-2 pointer-events-none"
        id="zero-note-global-mark"
        aria-label="Zero Note brand mark"
      >
        <div className="w-6 h-6 bg-black rounded-none flex items-center justify-center">
          <div className="w-2 h-2 bg-white"></div>
        </div>
        <span className="font-bold tracking-widest text-sm text-black font-mono uppercase">
          ZERO NOTE
        </span>
      </div>
      
      {/* Global Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-4 right-4 z-50 max-w-lg mx-auto bg-rose-50 border border-rose-100 p-4 rounded-xl shadow-lg flex items-center justify-between text-xs text-rose-700 font-medium"
            id="error-banner"
          >
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="bg-rose-100 hover:bg-rose-200 text-rose-800 px-2.5 py-1 rounded-md cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global AI Generating Transition Overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center select-none"
            id="loading-overlay"
          >
            <div className="flex flex-col items-center max-w-sm text-center px-6">
              {/* Dancing active mascot */}
              <motion.div
                animate={{
                  y: [0, -14, 0],
                  rotate: [-4, 4, -4],
                  scale: [1, 1.06, 1],
                }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative mb-6"
                id="dancing-mascot-container"
              >
                <div className={`absolute inset-0 rounded-full animate-pulse opacity-30 filter blur-xl ${theme.bgColor}`} />
                <MascotSvg profileId={activeProfileId} sizeClass="w-32 h-32 md:w-36 md:h-36" />
              </motion.div>

              <h2 className="text-lg font-mono text-black tracking-wider uppercase font-bold">
                Preparing Zero Note Drive Mix
              </h2>
              <p className="text-xs text-zinc-500 leading-relaxed mt-2.5">
                Matching the prompt with Cyanite, preparing separated music layers, and mapping the track into a Drivable-ready music package...
              </p>
              
              <div className="flex items-center gap-2 mt-6 text-[10px] font-mono text-zinc-400">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-zinc-500" />
                <span>ZERO NOTE PIPELINE IN PROGRESS</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main View Sliding Transitions Area */}
      <div className="flex-1 w-full overflow-y-auto relative">
        <AnimatePresence mode="wait">
          {currentView === 'home' ? (
            <motion.div
              key="home-view"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.45, ease: 'easeInOut' }}
              className="w-full h-full"
            >
              <DialHome
                catalog={catalog}
                onGenerate={handleGenerateRecommendations}
                loading={loading}
                isPlaying={isPlaying}
                currentTrack={currentTrack}
                onPlayTrack={handlePlayTrack}
                history={history}
                activeProfileId={activeProfileId}
                setActiveProfileId={handleSetActiveProfileId}
              />
            </motion.div>
          ) : (
            <motion.div
              key="graph-view"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.45, ease: 'easeInOut' }}
              className="w-full h-full"
            >
              <KnowledgeGraph
                tracks={recommendedTracks}
                moodDetected={moodDetected}
                explanation={explanation}
                onBack={() => {
                  setCurrentView('home');
                }}
                onPlayTrack={handlePlayTrack}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onTogglePlay={handleTogglePlay}
                onNext={handleNextTrack}
                onPrev={handlePrevTrack}
                activeProfileId={activeProfileId}
                demoPipelineJob={demoPipelineJob}
                onStartDemoPipeline={handleStartDemoPipeline}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
