"use client";

import { useEffect, useRef, useState } from "react";
import { FiClipboard, FiTrash2, FiMic, FiMicOff, FiZap } from "react-icons/fi";
import { useToast } from "@/context/ToastContext";

interface Props {
  value: string;
  onChange: (v: string) => void;
  onGenerate: () => void;
  loading: boolean;
}

// Minimal shape for the Web Speech API (not in default TS lib).
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: any) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: any) => void) | null;
  start: () => void;
  stop: () => void;
}

export default function NotesInput({ value, onChange, onGenerate, loading }: Props) {
  const { showToast } = useToast();
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const chars = value.length;
  const readingTime = Math.max(1, Math.round((words / 200) * 10) / 10);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChange(value ? value + " " + text : text);
        showToast("success", "Pasted from clipboard!");
      }
    } catch {
      showToast("error", "Clipboard access denied. Paste manually with Ctrl+V.");
    }
  };

  const handleClear = () => {
    onChange("");
    showToast("info", "Notes cleared.");
  };

  const toggleListening = () => {
    const w = window as any;
    const SpeechRecognitionCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      showToast("error", "Speech recognition isn't supported in this browser.");
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const recognition: SpeechRecognitionLike = new SpeechRecognitionCtor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    let finalTranscript = "";
    recognition.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += transcript + " ";
        else interim += transcript;
      }
      onChange((value ? value + " " : "") + finalTranscript + interim);
    };
    recognition.onerror = () => {
      showToast("error", "Speech recognition error. Please try again.");
      setListening(false);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
    showToast("info", "Listening... speak now.");
  };

  return (
    <div className="glass rounded-3xl border border-white/30 dark:border-white/10 p-5 sm:p-6 shadow-lg">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <h2 className="text-lg font-bold">📝 Your Notes</h2>
        <div className="flex gap-2">
          <button
            onClick={handlePaste}
            className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-3 py-1.5 text-xs font-medium hover:scale-105 transition-transform"
          >
            <FiClipboard size={14} /> Paste
          </button>
          <button
            onClick={toggleListening}
            className={`ripple flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-transform hover:scale-105 ${
              listening
                ? "bg-red-500 text-white"
                : "glass border border-white/30 dark:border-white/10"
            }`}
          >
            {listening ? <FiMicOff size={14} /> : <FiMic size={14} />}
            {listening ? "Stop" : "Speak"}
          </button>
          <button
            onClick={handleClear}
            className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-3 py-1.5 text-xs font-medium hover:scale-105 transition-transform text-red-500"
          >
            <FiTrash2 size={14} /> Clear
          </button>
        </div>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste your notes here..."
        rows={12}
        className="w-full resize-y rounded-2xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-black/20 p-4 text-sm sm:text-base leading-relaxed outline-none focus:ring-2 focus:ring-indigo-400 transition-shadow"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap gap-4">
          <span>📖 {words} words</span>
          <span>🔤 {chars} characters</span>
          <span>⏱ {readingTime} min read</span>
        </div>
        <button
          onClick={onGenerate}
          disabled={loading || value.trim().length < 40}
          className="ripple btn-gradient flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white shadow-md disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiZap /> {loading ? "Generating..." : "Generate"}
        </button>
      </div>
      {value.trim().length > 0 && value.trim().length < 40 && (
        <p className="mt-2 text-xs text-orange-500">Add a bit more text (min 40 characters) to generate results.</p>
      )}
      <p className="mt-2 text-[11px] text-slate-400 hidden sm:block">
        Tip: press <kbd className="rounded bg-slate-200 dark:bg-white/10 px-1">Ctrl</kbd> +{" "}
        <kbd className="rounded bg-slate-200 dark:bg-white/10 px-1">Enter</kbd> to generate instantly.
      </p>
    </div>
  );
}
