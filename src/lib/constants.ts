export const MAX_CHAR_LIMIT = 2500;
export const MIN_CHAR_LIMIT = 20;

export interface ExampleSnippet {
  id: string;
  title: string;
  icon: 'legal' | 'medical' | 'banking';
  text: string;
}

export const EXAMPLE_SNIPPETS: ExampleSnippet[] = [
  {
    id: 'legal-notice',
    title: 'Legal Notice',
    icon: 'legal',
    text: `DEFAULT & REMEDIES NOTICE: The Tenant hereby covenants with the Landlord that the Lessee shall observe, perform, and adhere to all stipulated convenances herein described, including quarterly upkeep, baseline mechanical preservation, routine thermal HVAC recalibration, and certified periodic inspections. In the event of any alleged failure or contractual breach, the non-breaching party must provide official written notice within 14 calendar days of discovery. Upon receipt of such notice, the recipient shall be granted a mandatory 30-day cure period to fully resolve, rectify, or cure the specified condition prior to any formal termination or eviction proceedings taking effect. This procedure and enforcement limitation strictly expires on March 31, 2026.`,
  },
  {
    id: 'medical-lab',
    title: 'Medical Lab',
    icon: 'medical',
    text: `COMPREHENSIVE METABOLIC & LIPID PANEL REPORT: Fasting plasma glucose level measured at 112 mg/dL (standard fasting reference range: 70-99 mg/dL), representing impaired fasting glycaemia. Glycated hemoglobin (HbA1c) measured at 5.9% (normal reference threshold: below 5.7%). Serum creatinine is 0.95 mg/dL with estimated GFR > 60 mL/min/1.73m2. Total serum cholesterol measured at 218 mg/dL with LDL fraction at 134 mg/dL. Patient was strictly fasting for 12 hours prior to venipuncture on November 15, 2026. Clinical follow-up evaluation and secondary repeat panel recommended within 90 days.`,
  },
  {
    id: 'banking-terms',
    title: 'Banking Terms',
    icon: 'banking',
    text: `CREDIT LINE DISCLOSURE STATEMENT: Your standard Variable Annual Percentage Rate (APR) for regular purchases is 24.99%, fluctuating with the U.S. Prime Rate plus a margin of 16.49%. A standard introductory promotional rate of 0% APR applies exclusively for the initial 12 billing cycles from account opening. Minimum monthly payment is calculated as the greater of $35.00 or 2.5% of the total statement balance. A late payment penalty assessment of up to $40.00 will be charged if payment is received past the 25-day grace period ending at 5:00 PM EST on the due date. An annual service fee of $95.00 is billed on the anniversary date.`,
  },
];

export interface PrivacyClaim {
  id: string;
  title: string;
  description: string;
  icon: 'clock' | 'lock' | 'shield' | 'cloud';
  enforcement: string; // PRD requirement: how this claim is technically enforced
}

export const PRIVACY_CLAIMS: PrivacyClaim[] = [
  {
    id: 'ephemeral',
    title: 'Ephemeral processing',
    description:
      'No permanent storage. Your text is processed in-memory for instant simplification and discarded immediately after.',
    icon: 'clock',
    enforcement:
      'Enforced: The database schema stores only metadata (requestId, userId, charCount, latency). Submitted text is never inserted into any database table or log file.',
  },
  {
    id: 'transit',
    title: 'Encrypted in transit',
    description:
      'All communications travel through secure, authenticated TLS channels directly to the processing engine.',
    icon: 'lock',
    enforcement:
      'Enforced: Strict TLS 1.3 encryption on all Supabase API and Edge Function HTTPS endpoints, protected by JWT bearer authentication.',
  },
  {
    id: 'zero-training',
    title: 'Zero model training',
    description:
      'Your inputs, simplified drafts, and outputs are never retained, logged, or used to fine-tune AI models.',
    icon: 'shield',
    enforcement:
      'Enforced: Enterprise zero-retention API policies with our AI providers guarantee data is not cached, stored, or used for model training.',
  },
  {
    id: 'external-provider',
    title: 'Processed by an external AI service',
    description:
      'Submitted text is sent to Google Gemini / OpenAI strictly to generate the plain-English explanation.',
    icon: 'cloud',
    enforcement:
      'Enforced: Calls originate solely from server-side Supabase Edge Functions with secret API keys. The client never communicates directly with the AI provider.',
  },
];

export const CONFIG = {
  APP_NAME: 'Simplifier',
  AI_PROVIDER_NAME: 'Google Gemini 2.0 / OpenAI',
  APPLE_SIGNIN_ENABLED: false, // Config flag: shows "Coming soon" state
  EDGE_FUNCTION_TIMEOUT_MS: 30000,
  ANON_RATE_LIMIT_PER_HOUR: 20,
};
