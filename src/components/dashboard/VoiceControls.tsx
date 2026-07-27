"use client";

import { useEffect, useRef, useState } from "react";
import { FiPlay, FiPause, FiSquare, FiVolume2 } from "react-icons/fi";
import { useToast } from "@/context/ToastContext";

interface Props {
  text: string;
}

export default function VoiceControls({ text }: Props) {
  const { showToast } = useToast();
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(1);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  const handlePlay = () => {
    if (!text.trim()) {
      showToast("error", "Nothing to read yet. Generate a summary first.");
      return;
    }
    if (!("speechSynthesis" in window)) {
      showToast("error", "Text-to-speech isn't supported in this browser.");
      return;
    }
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
      setSpeaking(true);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.onend = () => {
      setSpeaking(false);
      setPaused(false);
    };
    utterance.onerror = () => {
      setSpeaking(false);
      setPaused(false);
    };
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  };

  const handlePause = () => {
    window.speechSynthesis.pause();
    setPaused(true);
    setSpeaking(false);
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={handlePlay}
        className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-3 py-1.5 text-xs font-medium hover:scale-105 transition-transform"
        title="Read aloud"
      >
        <FiPlay size={13} /> {paused ? "Resume" : "Play"}
      </button>
      <button
        onClick={handlePause}
        disabled={!speaking}
        className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-3 py-1.5 text-xs font-medium hover:scale-105 transition-transform disabled:opacity-40"
      >
        <FiPause size={13} /> Pause
      </button>
      <button
        onClick={handleStop}
        disabled={!speaking && !paused}
        className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-3 py-1.5 text-xs font-medium hover:scale-105 transition-transform disabled:opacity-40"
      >
        <FiSquare size={13} /> Stop
      </button>
      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <FiVolume2 size={14} />
        <input
          type="range"
          min={0.5}
          max={1.8}
          step={0.1}
          value={rate}
          onChange={(e) => setRate(parseFloat(e.target.value))}
          className="w-20 accent-indigo-600"
        />
        <span>{rate.toFixed(1)}x</span>
      </div>
    </div>
  );
}
