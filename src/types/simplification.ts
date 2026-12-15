export type ReadingLevel = 'Simple' | 'Standard' | 'Detailed' | 'Beginner';

export interface ImportantDetail {
  label: string;
  value: string;
  category?: 'deadline' | 'condition' | 'exception' | 'warning' | 'general';
}

export type PreservedFact = ImportantDetail;

export interface SimplificationStep {
  title: string;
  body: string;
}

export interface SimplificationResult {
  title: string;
  intro: string;
  steps: SimplificationStep[];
  importantDetails?: ImportantDetail[];
  preservedFacts: PreservedFact[];
  limitations: string[];
  unsupported: boolean;
  possibleNegationFlip?: boolean;
}

export type SimplifyResponsePayload = SimplificationResult;

export type SimplifierErrorCode =
  | 'TIMEOUT'
  | 'AI_SERVICE_ERROR'
  | 'EMPTY_RESPONSE'
  | 'MALFORMED_RESPONSE'
  | 'UNSUPPORTED_LANGUAGE'
  | 'RATE_LIMITED'
  | 'INVALID_INPUT'
  | 'MEANING_CHECK_FAILED'
  | 'NETWORK_ERROR';

export interface SessionItem {
  id: string;
  requestId: string;
  timestamp: number;
  originalText: string;
  level?: ReadingLevel;
  result: SimplificationResult;
}

export type AppTab = 'simplify' | 'sessions';
