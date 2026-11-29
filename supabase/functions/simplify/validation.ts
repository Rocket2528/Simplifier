// Language detection & basic input validation for Supabase Edge Function

export function validateInput(text: unknown, requestId: unknown): { valid: boolean; code?: string; error?: string } {
  if (typeof requestId !== 'string' || !requestId.trim()) {
    return { valid: false, code: 'INVALID_INPUT', error: 'Missing or invalid requestId.' };
  }

  if (typeof text !== 'string') {
    return { valid: false, code: 'INVALID_INPUT', error: 'Input text must be a string.' };
  }

  const trimmed = text.trim();
  if (!trimmed) {
    return { valid: false, code: 'INVALID_INPUT', error: 'Input text cannot be empty or whitespace only.' };
  }

  if (trimmed.length > 2500) {
    return { valid: false, code: 'INVALID_INPUT', error: 'Input exceeds maximum allowed limit of 2,500 characters.' };
  }

  // English-only language check (PRD requirement)
  // MVP supports English only; verify ASCII / Latin character ratio and presence of common English structure
  if (!isLikelyEnglish(trimmed)) {
    return {
      valid: false,
      code: 'UNSUPPORTED_LANGUAGE',
      error: 'Unsupported language detected. Simplifier MVP currently supports English text only.',
    };
  }

  return { valid: true };
}

export function isLikelyEnglish(text: string): boolean {
  // Check basic character distribution: standard Latin letters, numbers, punctuation
  const totalChars = text.length;
  if (totalChars === 0) return false;

  const latinCharMatches = text.match(/[a-zA-Z0-9\s.,!?'"()\-:;%$]/g);
  const latinCount = latinCharMatches ? latinCharMatches.length : 0;
  const latinRatio = latinCount / totalChars;

  // If less than 75% Latin/standard characters, reject as unsupported language
  if (latinRatio < 0.75) {
    return false;
  }

  // Check for common English stopwords
  const commonEnglishWords = [
    'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it',
    'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but',
    'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will',
    'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out',
    'if', 'about', 'who', 'get', 'which', 'go', 'me', 'shall', 'notice', 'terms'
  ];

  const words = text.toLowerCase().match(/\b[a-z]{2,}\b/g) || [];
  if (words.length < 3) {
    // If very short (e.g. 20-30 chars), allow if latin ratio is high
    return true;
  }

  let englishStopwordCount = 0;
  for (const word of words) {
    if (commonEnglishWords.includes(word)) {
      englishStopwordCount++;
    }
  }

  // At least 10% of recognized words should be standard English words
  return englishStopwordCount / words.length >= 0.08;
}
