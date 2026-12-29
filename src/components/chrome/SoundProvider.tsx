"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface SoundContextValue {
  muted: boolean;
  toggleMute: () => void;
  playTick: () => void;
  playPop: () => void;
  playChime: () => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

/**
 * Lightweight Web Audio API sound engine for tactile UI feedback.
 * Zero external MP3 dependencies; respects user mute preference.
 */
export function SoundProvider({ children }: { children: ReactNode }) {
  const [muted, setMuted] = useState(true);
  const ctxRef = useRef<AudioContext | null>(null);

  const ensureContext = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === "suspended") {
      void ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const playTone = useCallback(
    (
      frequency: number,
      endFrequency: number,
      durationSec: number,
      volume: number,
      type: OscillatorType = "sine",
    ) => {
      if (muted) return;
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, now);
      osc.frequency.exponentialRampToValueAtTime(endFrequency, now + durationSec);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    },
    [muted, ensureContext],
  );

  const playTick = useCallback(
    () => playTone(620, 420, 0.045, 0.035, "triangle"),
    [playTone],
  );
  const playPop = useCallback(
    () => playTone(360, 680, 0.09, 0.055, "sine"),
    [playTone],
  );
  const playChime = useCallback(
    () => playTone(520, 780, 0.14, 0.045, "sine"),
    [playTone],
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (!next) {
        const ctx = ensureContext();
        if (ctx) {
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(480, now);
          osc.frequency.exponentialRampToValueAtTime(720, now + 0.1);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.045, now + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.13);
        }
      }
      return next;
    });
  }, [ensureContext]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, []);

  const value = useMemo(
    () => ({ muted, toggleMute, playTick, playPop, playChime }),
    [muted, toggleMute, playTick, playPop, playChime],
  );

  return (
    <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
  );
}

export function useSound(): SoundContextValue {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    return {
      muted: true,
      toggleMute: () => {},
      playTick: () => {},
      playPop: () => {},
      playChime: () => {},
    };
  }
  return ctx;
}
