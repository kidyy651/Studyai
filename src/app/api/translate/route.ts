// Free, keyless translation proxy using the MyMemory Translation API.
// Splits long text into safe-sized chunks (MyMemory limits ~500 chars/request)
// and stitches the results back together.

export const dynamic = "force-dynamic";

const LANG_CODES: Record<string, string> = {
  english: "en",
  urdu: "ur",
  arabic: "ar",
  french: "fr",
  hindi: "hi",
  spanish: "es",
  chinese: "zh",
};

function chunkText(text: string, maxLen: number): string[] {
  const sentences = text.match(/[^.!?]+[.!?]*/g) || [text];
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if ((current + sentence).length > maxLen && current.length > 0) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.length ? chunks : [text];
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    const targetLang = String(body?.target || "").toLowerCase();
    const target = LANG_CODES[targetLang] || targetLang;

    if (!text) {
      return Response.json({ error: "No text provided." }, { status: 400 });
    }
    if (!target) {
      return Response.json({ error: "No target language provided." }, { status: 400 });
    }

    const chunks = chunkText(text, 450);
    const translatedChunks: string[] = [];

    for (const chunk of chunks) {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        chunk,
      )}&langpair=en|${target}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw new Error(`Translation API error: ${res.status}`);
      const data = await res.json();
      const translated = data?.responseData?.translatedText;
      translatedChunks.push(typeof translated === "string" ? translated : chunk);
    }

    return Response.json({ translated: translatedChunks.join(" ") });
  } catch (err) {
    console.error("translate error", err);
    return Response.json(
      { error: "Translation service is temporarily unavailable. Please try again." },
      { status: 502 },
    );
  }
}
