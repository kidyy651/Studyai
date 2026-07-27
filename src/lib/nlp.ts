// A fully local, dependency-free "AI" engine for the notes summarizer.
// It uses classic extractive-NLP heuristics (word-frequency scoring,
// pattern matching, and readability formulas) so the whole app works
// with zero paid APIs and zero external AI services.

import type {
  Analysis,
  DifficultyResult,
  Flashcard,
  KeyPoints,
  KeywordItem,
  QuizItem,
  Stats,
  Summaries,
} from "./types";

const STOPWORDS = new Set(
  `a about above after again against all am an and any are aren't as at be because been before being below between both but by can't cannot could couldn't did didn't do does doesn't doing don't down during each few for from further had hadn't has hasn't have haven't having he he'd he'll he's her here here's hers herself him himself his how how's i i'd i'll i'm i've if in into is isn't it it's its itself let's me more most mustn't my myself no nor not of off on once only or other ought our ours ourselves out over own same shan't she she'd she'll she's should shouldn't so some such than that that's the their theirs them themselves then there there's these they they'd they'll they're they've this those through to too under until up very was wasn't we we'd we'll we're we've were weren't what what's when when's where where's which while who who's whom why why's with won't would wouldn't you you'd you'll you're you've your yours yourself yourselves also thus hence upon among within without across per etc via using used use one two three four five many much lot lots things thing way ways`.split(
    /\s+/,
  ),
);

const SIMPLE_WORDS: Record<string, string> = {
  utilize: "use",
  utilise: "use",
  demonstrate: "show",
  approximately: "about",
  numerous: "many",
  subsequently: "later",
  facilitate: "help",
  commence: "start",
  terminate: "end",
  acquire: "get",
  sufficient: "enough",
  fundamental: "basic",
  significant: "important",
  additional: "extra",
  comprehend: "understand",
  endeavor: "try",
  ascertain: "find out",
  consequently: "so",
  nevertheless: "still",
  furthermore: "also",
  therefore: "so",
  prior: "before",
  obtain: "get",
  regarding: "about",
  initiate: "start",
  indicate: "show",
  necessitate: "require",
  component: "part",
  methodology: "method",
  predominantly: "mostly",
};

export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function splitSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const matches = cleaned.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g);
  if (!matches) return [cleaned];
  return matches.map((s) => s.trim()).filter((s) => s.length > 0);
}

export function tokenizeWords(text: string): string[] {
  return (text.toLowerCase().match(/[a-zA-Z][a-zA-Z'-]*/g) || []).filter(
    (w) => w.length > 1 || w === "a" || w === "i",
  );
}

export function computeStats(text: string): Stats {
  const words = tokenizeWords(text);
  const sentences = splitSentences(text);
  const paragraphs = splitParagraphs(text) || [text];
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, "").length;
  const wordCount = words.length || 1;
  return {
    words: words.length,
    characters,
    charactersNoSpaces,
    sentences: sentences.length,
    paragraphs: Math.max(paragraphs.length, text.trim() ? 1 : 0),
    readingTimeMinutes: Math.max(1, Math.round((wordCount / 200) * 10) / 10),
    speakingTimeMinutes: Math.max(1, Math.round((wordCount / 130) * 10) / 10),
  };
}

function wordFrequencies(words: string[]): Map<string, number> {
  const freq = new Map<string, number>();
  for (const w of words) {
    if (STOPWORDS.has(w) || w.length < 3) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  return freq;
}

function scoreSentences(
  sentences: string[],
  freq: Map<string, number>,
): number[] {
  const maxFreq = Math.max(1, ...Array.from(freq.values()));
  return sentences.map((sentence, idx) => {
    const words = tokenizeWords(sentence);
    if (words.length === 0) return 0;
    let score = 0;
    for (const w of words) {
      const f = freq.get(w) || 0;
      score += f / maxFreq;
    }
    score = score / Math.sqrt(words.length);
    // Positional bonus: earlier sentences in the text are often more central.
    if (idx === 0) score *= 1.35;
    else if (idx < 3) score *= 1.15;
    // Slight bonus for sentences containing numbers (often facts).
    if (/\d/.test(sentence)) score *= 1.08;
    return score;
  });
}

function pickTopSentences(
  sentences: string[],
  scores: number[],
  count: number,
): string[] {
  const indexed = sentences.map((s, i) => ({ s, i, score: scores[i] }));
  indexed.sort((a, b) => b.score - a.score);
  const top = indexed.slice(0, Math.max(1, count));
  top.sort((a, b) => a.i - b.i);
  return top.map((t) => t.s);
}

function toEasyEnglish(text: string): string {
  let result = text;
  for (const [hard, easy] of Object.entries(SIMPLE_WORDS)) {
    const re = new RegExp(`\\b${hard}\\b`, "gi");
    result = result.replace(re, easy);
  }
  // Break up very long sentences at conjunctions for easier reading.
  result = result.replace(/,\s*(which|and|but|because|so)\s+/gi, ". $1 ");
  // Capitalize sentence starts after our manual splitting.
  result = result.replace(/(^|\.\s+)([a-z])/g, (_m, p1, p2) => p1 + p2.toUpperCase());
  return result;
}

function buildSummaries(sentences: string[], freq: Map<string, number>): Summaries {
  if (sentences.length === 0) {
    return { short: "", medium: "", detailed: "", easy: "" };
  }
  const scores = scoreSentences(sentences, freq);
  const total = sentences.length;

  const shortCount = Math.max(1, Math.round(total * 0.15));
  const mediumCount = Math.max(shortCount + 1, Math.round(total * 0.35));
  const detailedCount = Math.max(mediumCount + 1, Math.round(total * 0.6));

  const short = pickTopSentences(sentences, scores, shortCount).join(" ");
  const medium = pickTopSentences(sentences, scores, mediumCount).join(" ");
  const detailed = pickTopSentences(sentences, scores, detailedCount).join(" ");
  const easy = toEasyEnglish(medium || short);

  return { short, medium, detailed, easy };
}

const DEFINITION_PATTERNS = [
  /\b([A-Z][\w\s-]{1,40}?)\s+(?:is|are|refers to|means|can be defined as|is defined as|is known as)\s+([^.!?]+[.!?])/,
  /\b([A-Z][\w\s-]{1,40}?)\s*[:\u2013-]\s*([^.!?]+[.!?])/,
];

function extractDefinitions(sentences: string[]): string[] {
  const results: string[] = [];
  for (const s of sentences) {
    for (const pattern of DEFINITION_PATTERNS) {
      const m = s.match(pattern);
      if (m && m[0].length < 220) {
        results.push(s.trim());
        break;
      }
    }
    if (results.length >= 8) break;
  }
  return Array.from(new Set(results));
}

function extractDates(text: string): string[] {
  const patterns = [
    /\b\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s*,?\s*\d{2,4}\b/gi,
    /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?,?\s*\d{2,4}\b/gi,
    /\b(?:1[0-9]{3}|20[0-9]{2})s?\b/g,
    /\b\d{1,2}(?:st|nd|rd|th)\s+century\b/gi,
  ];
  const found = new Set<string>();
  for (const p of patterns) {
    const matches = text.match(p);
    if (matches) matches.forEach((m) => found.add(m.trim()));
  }
  return Array.from(found).slice(0, 15);
}

function extractNames(text: string): string[] {
  const sentences = splitSentences(text);
  const found = new Set<string>();
  for (const sentence of sentences) {
    const words = sentence.split(/\s+/);
    for (let i = 0; i < words.length; i++) {
      const clean = words[i].replace(/[^A-Za-z-]/g, "");
      if (!clean) continue;
      const isCapitalized = /^[A-Z][a-z]+$/.test(clean);
      if (!isCapitalized) continue;
      if (i === 0 && STOPWORDS.has(clean.toLowerCase())) continue;
      // Try to extend into a multi-word proper noun (e.g. "New York").
      let phrase = clean;
      let j = i + 1;
      while (j < words.length) {
        const next = words[j].replace(/[^A-Za-z-]/g, "");
        if (/^[A-Z][a-z]+$/.test(next)) {
          phrase += " " + next;
          j++;
        } else break;
      }
      if (phrase.split(" ").length >= 1 && !STOPWORDS.has(phrase.toLowerCase())) {
        found.add(phrase);
      }
      i = j - 1;
    }
  }
  return Array.from(found)
    .filter((n) => n.length > 2)
    .slice(0, 15);
}

function extractFormulas(text: string): string[] {
  const patterns = [
    /\b[A-Za-z]\s*=\s*[A-Za-z0-9()+\-*/^ .]+/g,
    /\b[A-Z][a-z]?\d(?:[A-Z][a-z]?\d?)*\b/g, // chemical formulas like H2O, CO2, C6H12O6
  ];
  const found = new Set<string>();
  for (const p of patterns) {
    const matches = text.match(p);
    if (matches) {
      matches.forEach((m) => {
        const trimmed = m.trim();
        if (trimmed.length > 1 && trimmed.length < 40) found.add(trimmed);
      });
    }
  }
  return Array.from(found).slice(0, 12);
}

function extractFacts(sentences: string[]): string[] {
  return sentences
    .filter((s) => /\d/.test(s) || /\b(percent|%|study|research|shows|found|according to)\b/i.test(s))
    .slice(0, 10);
}

function extractKeyPoints(text: string, sentences: string[]): KeyPoints {
  return {
    concepts: pickTopSentences(
      sentences,
      scoreSentences(sentences, wordFrequencies(tokenizeWords(text))),
      Math.min(6, Math.max(2, Math.round(sentences.length * 0.25))),
    ),
    definitions: extractDefinitions(sentences),
    facts: extractFacts(sentences),
    dates: extractDates(text),
    names: extractNames(text),
    formulas: extractFormulas(text),
  };
}

function extractKeywords(text: string): KeywordItem[] {
  const words = tokenizeWords(text);
  const freq = wordFrequencies(words);
  const maxFreq = Math.max(1, ...Array.from(freq.values()));
  const sentences = splitSentences(text);

  const items: KeywordItem[] = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([word, count]) => {
      const definitionSentence = sentences.find((s) =>
        new RegExp(`\\b${word}\\b`, "i").test(s),
      );
      return {
        word,
        count,
        weight: Math.round((count / maxFreq) * 100) / 100,
        definition: definitionSentence
          ? definitionSentence.trim().slice(0, 180)
          : `Appears ${count} time${count > 1 ? "s" : ""} in your notes.`,
      };
    });
  return items;
}

function detectDifficulty(text: string, stats: Stats): DifficultyResult {
  const words = tokenizeWords(text);
  const uniqueWords = new Set(words);
  const avgWordLen =
    words.reduce((sum, w) => sum + w.length, 0) / Math.max(1, words.length);
  const avgSentenceLen = stats.words / Math.max(1, stats.sentences);
  const longWordRatio =
    words.filter((w) => w.length >= 7).length / Math.max(1, words.length);
  const lexicalDiversity = uniqueWords.size / Math.max(1, words.length);

  // Simplified Flesch-like complexity score (0 easy -> 100 hard).
  const rawScore =
    avgSentenceLen * 0.9 + longWordRatio * 100 * 0.9 + lexicalDiversity * 20;
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  let level: DifficultyResult["level"] = "Easy";
  if (score > 65) level = "Hard";
  else if (score > 35) level = "Medium";

  const baseMinutes = stats.words / 150;
  const multiplier = level === "Hard" ? 2.2 : level === "Medium" ? 1.5 : 1;
  const studyMinutes = Math.max(2, Math.round(baseMinutes * multiplier));
  const estimatedStudyTime =
    studyMinutes >= 60
      ? `${Math.round((studyMinutes / 60) * 10) / 10} hr`
      : `${studyMinutes} min`;

  const confidence = Math.max(
    40,
    Math.min(97, Math.round(40 + Math.log10(stats.words + 1) * 25)),
  );

  return { level, score, estimatedStudyTime, confidence };
}

function generateQuiz(
  sentences: string[],
  keywords: KeywordItem[],
  keyPoints: KeyPoints,
): QuizItem[] {
  const quiz: QuizItem[] = [];
  const usableKeywords = keywords.filter((k) => k.word.length > 3);

  // Multiple choice: blank the keyword out of a sentence containing it.
  for (const kw of usableKeywords.slice(0, 4)) {
    const sentence = sentences.find((s) =>
      new RegExp(`\\b${kw.word}\\b`, "i").test(s),
    );
    if (!sentence) continue;
    const blanked = sentence.replace(
      new RegExp(`\\b${kw.word}\\b`, "i"),
      "ـــــ",
    );
    const distractors = usableKeywords
      .filter((k) => k.word !== kw.word)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((k) => k.word);
    while (distractors.length < 3) distractors.push("none of these");
    const options = [...distractors, kw.word].sort(() => Math.random() - 0.5);
    quiz.push({
      type: "mcq",
      question: `Fill the blank: ${blanked}`,
      options,
      answerIndex: options.indexOf(kw.word),
    });
  }

  // True / False: keep some real sentences, flip keywords in others.
  const factSentences = keyPoints.facts.length ? keyPoints.facts : sentences;
  factSentences.slice(0, 4).forEach((sentence, idx) => {
    const shouldFlip = idx % 2 === 1 && usableKeywords.length >= 2;
    if (shouldFlip) {
      const kw = usableKeywords[idx % usableKeywords.length];
      const other = usableKeywords[(idx + 1) % usableKeywords.length];
      const flipped = sentence.replace(
        new RegExp(`\\b${kw.word}\\b`, "i"),
        other.word,
      );
      quiz.push({ type: "tf", question: flipped, answer: flipped === sentence ? true : false });
    } else {
      quiz.push({ type: "tf", question: sentence, answer: true });
    }
  });

  // Fill in the blanks (no options).
  for (const kw of usableKeywords.slice(4, 8)) {
    const sentence = sentences.find((s) =>
      new RegExp(`\\b${kw.word}\\b`, "i").test(s),
    );
    if (!sentence) continue;
    const blanked = sentence.replace(
      new RegExp(`\\b${kw.word}\\b`, "i"),
      "______",
    );
    quiz.push({ type: "fill", question: blanked, answer: kw.word });
  }

  // Short questions from definitions.
  keyPoints.definitions.slice(0, 3).forEach((def) => {
    const subjectMatch = def.match(/^([A-Z][\w\s-]{1,40}?)\s+(?:is|are|refers to|means)/);
    const subject = subjectMatch ? subjectMatch[1].trim() : "this concept";
    quiz.push({
      type: "short",
      question: `What is ${subject}?`,
      answer: def,
    });
  });

  // Long questions from top concepts.
  keyPoints.concepts.slice(0, 2).forEach((concept) => {
    quiz.push({
      type: "long",
      question: `Explain in detail: "${concept.slice(0, 60)}${
        concept.length > 60 ? "..." : ""
      }"`,
      answer: concept,
    });
  });

  return quiz;
}

function generateFlashcards(
  keywords: KeywordItem[],
  keyPoints: KeyPoints,
  sentences: string[],
): Flashcard[] {
  const cards: Flashcard[] = [];

  for (const kw of keywords.slice(0, 10)) {
    cards.push({
      front: `What is "${kw.word}"?`,
      back: kw.definition,
    });
  }

  keyPoints.definitions.slice(0, 6).forEach((def) => {
    const subjectMatch = def.match(/^([A-Z][\w\s-]{1,40}?)\s+(?:is|are|refers to|means)/);
    const subject = subjectMatch ? subjectMatch[1].trim() : def.slice(0, 30);
    cards.push({ front: `Define: ${subject}`, back: def });
  });

  keyPoints.dates.slice(0, 4).forEach((date) => {
    const sentence = sentences.find((s) => s.includes(date));
    if (sentence) {
      cards.push({ front: `What happened around ${date}?`, back: sentence });
    }
  });

  // Deduplicate by front text.
  const seen = new Set<string>();
  return cards.filter((c) => {
    if (seen.has(c.front)) return false;
    seen.add(c.front);
    return true;
  });
}

export function analyzeText(rawText: string): Analysis {
  const text = rawText.trim();
  const sentences = splitSentences(text);
  const words = tokenizeWords(text);
  const freq = wordFrequencies(words);

  const stats = computeStats(text);
  const summaries = buildSummaries(sentences, freq);
  const keyPoints = extractKeyPoints(text, sentences);
  const keywords = extractKeywords(text);
  const difficulty = detectDifficulty(text, stats);
  const quiz = generateQuiz(sentences, keywords, keyPoints);
  const flashcards = generateFlashcards(keywords, keyPoints, sentences);

  return {
    stats,
    summaries,
    keyPoints,
    keywords,
    quiz,
    flashcards,
    difficulty,
  };
}

export function deriveTitle(text: string): string {
  const sentences = splitSentences(text);
  const first = sentences[0] || text;
  const words = first.split(/\s+/).slice(0, 8).join(" ");
  return words.length > 60 ? words.slice(0, 60) + "..." : words || "Untitled Notes";
}
