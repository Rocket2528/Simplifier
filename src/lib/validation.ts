export function isLikelyEnglish(text: string): boolean {
  const totalChars = text.length;
  if (totalChars === 0) return false;

  const latinCharMatches = text.match(/[a-zA-Z0-9\s.,!?'"()\-:;%$]/g);
  const latinCount = latinCharMatches ? latinCharMatches.length : 0;
  const latinRatio = latinCount / totalChars;

  if (latinRatio < 0.75) {
    return false;
  }

  const commonEnglishWords = [
    'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it',
    'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but',
    'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will',
    'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out',
    'if', 'about', 'who', 'get', 'which', 'go', 'me', 'shall', 'notice', 'terms'
  ];

  const words = text.toLowerCase().match(/\b[a-z]{2,}\b/g) || [];
  if (words.length < 3) {
    return true;
  }

  let englishStopwordCount = 0;
  for (const word of words) {
    if (commonEnglishWords.includes(word)) {
      englishStopwordCount++;
    }
  }

  return englishStopwordCount / words.length >= 0.08;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Normalizes an email address for consistent comparison and storage.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Validates basic email format before sending requests to auth endpoints.
 */
export function isValidEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  return normalized.length > 0 && normalized.length <= 254 && EMAIL_REGEX.test(normalized);
}
