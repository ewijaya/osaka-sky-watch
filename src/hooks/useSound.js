/**
 * useSound.js
 *
 * Custom React hook for managing sound effects using Web Audio API
 * Handles radar sweep and aircraft ping sounds with mute toggle
 * Uses synthesized sounds instead of external audio files
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';

/**
 * Hook for managing sound effects
 *
 * @returns {Object} Sound control functions and state
 */
export const useSound = () => {
  // Muted state (default: true - muted by default for mobile compatibility)
  const [isMuted, setIsMuted] = useLocalStorage('soundMuted', true);

  // Audio context ref
  const audioContextRef = useRef(null);

  // Track if audio has been initialized (user interaction required)
  const [isInitialized, setIsInitialized] = useState(false);

  /**
   * Initialize audio context
   * Called after first user interaction to comply with autoplay policies
   */
  const initializeAudio = useCallback(() => {
    if (isInitialized || audioContextRef.current) return;

    try {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      setIsInitialized(true);
    } catch (err) {
      console.error('Error initializing audio context:', err);
    }
  }, [isInitialized]);

  /**
   * Toggle mute state
   */
  const toggleMute = useCallback(() => {
    // Initialize audio on first unmute (user interaction)
    if (isMuted && !isInitialized) {
      initializeAudio();
    }
    // Resume suspended audio context (browser autoplay policy)
    if (isMuted && audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }
    setIsMuted(!isMuted);
  }, [isMuted, isInitialized, initializeAudio, setIsMuted]);

  /**
   * Play radar sweep sound - a soft whoosh
   * Called on each data refresh
   */
  const playSweep = useCallback(() => {
    if (isMuted || !audioContextRef.current) return;
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }

    try {
      const ctx = audioContextRef.current;
      const now = ctx.currentTime;

      // Create a filtered noise for sweep effect
      const duration = 0.8;

      // Create oscillator for base tone
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + duration);

      // Create gain for envelope
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.08, now + 0.1);
      gainNode.gain.linearRampToValueAtTime(0.04, now + duration * 0.5);
      gainNode.gain.linearRampToValueAtTime(0, now + duration);

      // Create filter for sweep effect
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, now);
      filter.frequency.exponentialRampToValueAtTime(100, now + duration);
      filter.Q.value = 5;

      // Connect nodes
      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      // Play
      osc.start(now);
      osc.stop(now + duration);

    } catch (err) {
      console.debug('Error playing sweep:', err);
    }
  }, [isMuted]);

  /**
   * Play aircraft ping sound - a short blip
   * Called when new aircraft is detected
   */
  const playPing = useCallback(() => {
    if (isMuted || !audioContextRef.current) return;
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }

    try {
      const ctx = audioContextRef.current;
      const now = ctx.currentTime;

      // Create oscillator for ping
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now); // A5 note
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.15); // Drop to A4

      // Create gain for envelope
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

      // Connect and play
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.25);

    } catch (err) {
      console.debug('Error playing ping:', err);
    }
  }, [isMuted]);

  /**
   * Play multiple pings for multiple new aircraft
   * Staggers the pings slightly for better audio effect
   */
  const playMultiplePings = useCallback((count) => {
    if (isMuted || count === 0) return;

    // Play first ping immediately
    playPing();

    // Stagger additional pings (max 3 additional)
    const additionalPings = Math.min(count - 1, 3);
    for (let i = 0; i < additionalPings; i++) {
      setTimeout(() => playPing(), (i + 1) * 150);
    }
  }, [isMuted, playPing]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, []);

  return {
    isMuted,
    toggleMute,
    playSweep,
    playPing,
    playMultiplePings,
    initializeAudio
  };
};

export default useSound;
