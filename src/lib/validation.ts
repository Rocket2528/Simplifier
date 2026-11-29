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
