"use client";

import { useState } from "react";
import { useToast } from "@/context/ToastContext";
import { FiGlobe } from "react-icons/fi";

const LANGUAGES = [
  { code: "english", label: "English 🇬🇧" },
  { code: "urdu", label: "Urdu 🇵🇰" },
  { code: "arabic", label: "Arabic 🇸🇦" },
  { code: "french", label: "French 🇫🇷" },
  { code: "hindi", label: "Hindi 🇮🇳" },
  { code: "spanish", label: "Spanish 🇪🇸" },
];

export default function TranslatePanel({ sourceText }: { sourceText: string }) {
  const { showToast } = useToast();
  const [lang, setLang] = useState("urdu");
  const [translated, setTranslated] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTranslate = async () => {
    if (!sourceText.trim()) {
      showToast("error", "Generate a summary first.");
      return;
    }
    setLoading(true);
    setTranslated("");
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: sourceText, target: lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Translation failed");
      setTranslated(data.translated);
      showToast("success", "Translated successfully!");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Translation failed.");
    } finally {
      setLoading(false);
    }
  };

  const isRtl = lang === "urdu" || lang === "arabic";

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl border border-white/30 dark:border-white/10 p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold mb-3">
          <FiGlobe /> Translate Summary
        </h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              className={`ripple rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                lang === l.code
                  ? "btn-gradient text-white shadow-md"
                  : "glass border border-white/30 dark:border-white/10"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
        <button
          onClick={handleTranslate}
          disabled={loading}
          className="ripple btn-gradient rounded-full px-6 py-2.5 text-sm font-semibold text-white shadow-md disabled:opacity-50"
        >
          {loading ? "Translating..." : "Translate Now"}
        </button>
      </div>

      {translated && (
        <div
          className="glass rounded-2xl border border-white/30 dark:border-white/10 p-5 text-sm sm:text-base leading-relaxed"
          dir={isRtl ? "rtl" : "ltr"}
        >
          {translated}
        </div>
      )}
    </div>
  );
}
