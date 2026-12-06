const DEVANAGARI = /[\u0900-\u097F]/;

/** Returns true when the text contains Hindi (Devanagari) characters. */
export function containsHindiScript(text: string): boolean {
  return DEVANAGARI.test(text);
}

async function translateWithMyMemory(text: string): Promise<string | null> {
  const url = new URL('https://api.mymemory.translated.net/get');
  url.searchParams.set('q', text);
  url.searchParams.set('langpair', 'hi|en');

  const response = await fetch(url);
  if (!response.ok) return null;

  const data = (await response.json()) as {
    responseData?: { translatedText?: string };
    responseStatus?: number;
  };

  const translated = data.responseData?.translatedText?.trim();
  if (!translated || data.responseStatus !== 200) return null;

  // MyMemory sometimes echoes the query when it fails quietly.
  if (translated === text) return null;
  return translated;
}

async function translateWithGoogleGtx(text: string): Promise<string | null> {
  const url = new URL('https://translate.googleapis.com/translate_a/single');
  url.searchParams.set('client', 'gtx');
  url.searchParams.set('sl', 'hi');
  url.searchParams.set('tl', 'en');
  url.searchParams.set('dt', 't');
  url.searchParams.set('q', text);

  const response = await fetch(url);
  if (!response.ok) return null;

  const data = (await response.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) return null;

  const translated = data[0]
    .map((part) => (Array.isArray(part) && typeof part[0] === 'string' ? part[0] : ''))
    .join('')
    .trim();

  return translated || null;
}

/**
 * Translates Hindi (Devanagari) text to English.
 * Latin-script text (English / Hinglish typed in English letters) is returned as-is.
 */
export async function translateToEnglish(text: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  if (!containsHindiScript(trimmed)) return trimmed;

  try {
    const fromMyMemory = await translateWithMyMemory(trimmed);
    if (fromMyMemory) return fromMyMemory;
  } catch {
    // fall through to backup translator
  }

  try {
    const fromGoogle = await translateWithGoogleGtx(trimmed);
    if (fromGoogle) return fromGoogle;
  } catch {
    // fall through
  }

  throw new Error('Could not translate remarks to English.');
}
