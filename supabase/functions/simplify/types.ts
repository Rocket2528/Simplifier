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

export interface SimplifyResponsePayload {
  title: string;
  intro: string;
  steps: SimplificationStep[];
  importantDetails?: ImportantDetail[];
  preservedFacts: PreservedFact[];
  limitations: string[];
  unsupported: boolean;
  possibleNegationFlip?: boolean;
}

export interface SimplifyRequestPayload {
  requestId: string;
  text: string;
}

export type SimplifyErrorCode =
  | 'TIMEOUT'
  | 'AI_SERVICE_ERROR'
  | 'EMPTY_RESPONSE'
  | 'MALFORMED_RESPONSE'
  | 'UNSUPPORTED_LANGUAGE'
  | 'RATE_LIMITED'
  | 'INVALID_INPUT'
  | 'MEANING_CHECK_FAILED';
