import { SimplifyResponsePayload } from './types';

export interface MeaningCheckResult {
  passed: boolean;
  missingTokens: string[];
  possibleNegationFlip: boolean;
}

export function performMeaningCheck(
  sourceText: string,
  result: SimplifyResponsePayload
): MeaningCheckResult {
  const detailsItems = result.importantDetails || result.preservedFacts || [];

  const outputSearchCorpus = [
    result.title,
    result.intro,
    ...result.steps.map((s) => `${s.title} ${s.body}`),
    ...detailsItems.map((f) => `${f.label} ${f.value}`),
    ...(result.preservedFacts ? result.preservedFacts.map((f) => `${f.label} ${f.value}`) : []),
  ]
    .join(' ')
    .toLowerCase();

  const tokenRegexes = [
    /\b\d+\s*[-–]\s*\d+\s*(?:business\s+days?|calendar\s+days?|days?|hours?)\b/gi,
    /\b\d+\s*(?:calendar\s+days?|business\s+days?|days?|hours?|months?|years?|weeks?|billing\s+cycles?)\b/gi,
    /\$\s*\d+(?:[.,]\d+)?/g,
    /\b\d+(?:[.,]\d+)?\s*%/g,
    /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4}\b/gi,
    /\b\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b/gi,
    /\b\d+(?:[.,]\d+)?\b/g,
  ];

  const extractedTokens = new Set<string>();

  for (const regex of tokenRegexes) {
    const matches = sourceText.match(regex);
    if (matches) {
      for (const m of matches) {
        const cleaned = m.trim().toLowerCase();
        if (cleaned.length > 0) {
          extractedTokens.add(cleaned);
        }
      }
    }
  }

  const missingTokens: string[] = [];
  for (const token of extractedTokens) {
    const digitsOnly = token.match(/\d+/g)?.join('');
    if (digitsOnly && digitsOnly.length > 1) {
      if (!outputSearchCorpus.includes(token) && !outputSearchCorpus.includes(digitsOnly)) {
        missingTokens.push(token);
      }
    } else if (!outputSearchCorpus.includes(token)) {
      missingTokens.push(token);
    }
  }

  const negationRegex = /\b(not|never|no|shall not|must not|cannot|neither|nor)\b/gi;
  const sourceNegations = sourceText.match(negationRegex);
  const outputNegations = outputSearchCorpus.match(negationRegex);

  const possibleNegationFlip = Boolean(
    sourceNegations && sourceNegations.length > 0 && (!outputNegations || outputNegations.length === 0)
  );

  const passed =
    missingTokens.length === 0 ||
    (extractedTokens.size > 0 && missingTokens.length / extractedTokens.size < 0.25);

  return {
    passed,
    missingTokens,
    possibleNegationFlip,
  };
}
