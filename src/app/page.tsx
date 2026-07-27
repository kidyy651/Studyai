import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import {
  FiZap,
  FiBookOpen,
  FiHelpCircle,
  FiLayers,
  FiMic,
  FiGlobe,
  FiTag,
  FiBarChart2,
  FiDownload,
  FiClock,
} from "react-icons/fi";

const FEATURES = [
  {
    icon: FiBookOpen,
    title: "Smart Summaries",
    desc: "Short, medium, detailed, and easy-English versions generated instantly.",
    color: "from-indigo-500 to-indigo-400",
  },
  {
    icon: FiTag,
    title: "Key Points & Keywords",
    desc: "Concepts, definitions, facts, dates, names, and formulas extracted automatically.",
    color: "from-purple-500 to-purple-400",
  },
  {
    icon: FiHelpCircle,
    title: "Quiz Generator",
    desc: "MCQs, True/False, fill-in-the-blanks, short & long questions with instant scoring.",
    color: "from-cyan-500 to-cyan-400",
  },
  {
    icon: FiLayers,
    title: "Flashcards",
    desc: "Flip-animation flashcards with shuffle & study mode to boost recall.",
    color: "from-emerald-500 to-emerald-400",
  },
  {
    icon: FiBarChart2,
    title: "Difficulty & Stats",
    desc: "Instant difficulty detection, reading time, and full text analytics.",
    color: "from-orange-500 to-orange-400",
  },
  {
    icon: FiMic,
    title: "Voice Tools",
    desc: "Text-to-speech playback and speech-to-text dictation, built right in.",
    color: "from-pink-500 to-pink-400",
  },
  {
    icon: FiGlobe,
    title: "Translation",
    desc: "Translate your summary into Urdu, Arabic, French, Hindi & more.",
    color: "from-blue-500 to-blue-400",
  },
  {
    icon: FiDownload,
    title: "Export Anywhere",
    desc: "Download as PDF, TXT, or DOCX, or copy & share in one click.",
    color: "from-violet-500 to-violet-400",
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden gradient-bg">
      <Navbar />

      {/* Hero */}
      <section className="relative mx-auto flex max-w-6xl flex-col-reverse items-center gap-10 px-4 pb-20 pt-14 sm:pt-20 lg:flex-row lg:gap-6">
        <div className="flex-1 text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full glass border border-white/30 dark:border-white/10 px-4 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
            <FiZap size={14} /> AI-Powered Study Companion
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Study Smarter <br className="hidden sm:block" />
            with <span className="gradient-text">AI</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-slate-600 dark:text-slate-300 sm:text-lg lg:mx-0">
            Paste your notes and instantly generate a{" "}
            <strong className="text-slate-800 dark:text-slate-100">Summary</strong>,{" "}
            <strong className="text-slate-800 dark:text-slate-100">Key Points</strong>,{" "}
            <strong className="text-slate-800 dark:text-slate-100">Quiz Questions</strong>, and{" "}
            <strong className="text-slate-800 dark:text-slate-100">Flashcards</strong> — in seconds.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start justify-center">
            <Link
              href="/dashboard"
              className="ripple btn-gradient inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-500/30"
            >
              <FiZap /> Start Summarizing
            </Link>
            <Link
              href="/history"
              className="glass inline-flex items-center gap-2 rounded-full border border-white/30 dark:border-white/10 px-7 py-3.5 text-base font-semibold text-slate-700 dark:text-slate-200 hover:scale-[1.02] transition-transform"
            >
              <FiClock /> View History
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start text-sm text-slate-500 dark:text-slate-400">
            <span>✅ 100% Free</span>
            <span>✅ No Sign-up</span>
            <span>✅ Works Offline-friendly AI Engine</span>
          </div>
        </div>
        <div className="relative flex-1">
          <div className="float relative mx-auto aspect-square w-full max-w-md">
            <Image
              src="/images/hero-illustration.png"
              alt="AI notes summarizer illustration"
              fill
              priority
              className="object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Everything you need to <span className="gradient-text">ace your exams</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
            One paste. Ten powerful AI-style study tools, generated instantly, right in your browser.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="glass group rounded-2xl border border-white/30 dark:border-white/10 p-6 shadow-md transition-transform hover:-translate-y-1.5 hover:shadow-xl"
            >
              <div
                className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${f.color} text-white shadow-lg`}
              >
                <f.icon size={20} />
              </div>
              <h3 className="text-base font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-4 pb-24">
        <div className="glass relative overflow-hidden rounded-3xl border border-white/30 dark:border-white/10 p-10 text-center shadow-xl">
          <h3 className="text-2xl font-bold sm:text-3xl">Ready to transform your notes?</h3>
          <p className="mx-auto mt-3 max-w-lg text-slate-600 dark:text-slate-300">
            Jump into the dashboard and turn any block of text into a full study kit in seconds.
          </p>
          <Link
            href="/dashboard"
            className="ripple btn-gradient mt-6 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-base font-semibold text-white shadow-lg"
          >
            <FiZap /> Get Started — It's Free
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/20 dark:border-white/10 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
        Built with ❤️ using StudyMind AI — no paid APIs, 100% in-browser & self-hosted AI engine.
      </footer>
    </div>
  );
}
