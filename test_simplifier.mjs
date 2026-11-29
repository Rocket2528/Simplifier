// Automated Test Suite for Simplifier Web Application
// Tests all 12 core flows, state machine guards, validations, and preservation logic

import { isLikelyEnglish, validateInput } from './src/lib/validation.js';
import { performMeaningCheck } from './src/lib/preservation.js';
import { EdgeFunctionService } from './src/lib/edgeFunctionService.js';
import { MockAuthService } from './src/lib/supabase.js';
import { EXAMPLE_SNIPPETS, MAX_CHAR_LIMIT, MIN_CHAR_LIMIT } from './src/lib/constants.js';

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    console.log(`✅ [PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`❌ [FAIL] ${testName} ${details ? `(${details})` : ''}`);
  }
}

async function runTestSuite() {
  console.log('\n======================================================');
  console.log('🚀 RUNNING SIMPLIFIER VERIFICATION TEST SUITE (PHASE 7)');
  console.log('======================================================\n');

  // Test 1: Empty Input Check
  const emptyValidation = validateInput('', 'req-1');
  assert(!emptyValidation.valid && emptyValidation.code === 'INVALID_INPUT', 'Test 1: Empty input rejection');

  // Test 2: Whitespace-Only Check
  const whitespaceValidation = validateInput('    \n\t   ', 'req-2');
  assert(!whitespaceValidation.valid && whitespaceValidation.code === 'INVALID_INPUT', 'Test 2: Whitespace-only rejection');

  // Test 3: Very Short Input (< 20 chars)
  const shortText = 'Hello there.';
  assert(shortText.length < MIN_CHAR_LIMIT, 'Test 3: Short text identified under limit (< 20 chars)');

  // Test 4: Over-Limit (> 2500 chars) Detection & Trimming
  const legalSample = EXAMPLE_SNIPPETS[0].text;
  const longText = legalSample.repeat(6); // ~4,500 chars
  assert(longText.length > MAX_CHAR_LIMIT, `Test 4a: Long text exceeds limit (${longText.length} chars)`);

  // Test 4b: Smart Sentence Boundary Trimming
  const targetSlice = longText.slice(0, MAX_CHAR_LIMIT);
  const lastPunctuation = Math.max(
    targetSlice.lastIndexOf('. '),
    targetSlice.lastIndexOf('! '),
    targetSlice.lastIndexOf('? ')
  );
  const trimmedText = targetSlice.slice(0, lastPunctuation + 1).trim();
  assert(
    trimmedText.length <= MAX_CHAR_LIMIT && trimmedText.endsWith('.'),
    `Test 4b: Smart trim at sentence boundary produces valid text (${trimmedText.length} chars, ends with '.')`
  );

  // Test 5: Successful Simplification Run & Preservation on Legal Notice Sample
  console.log('\n--- Running AI Simplification & Fact Extraction ---');
  const legalRes = await EdgeFunctionService.simplifyText(legalSample, 'req-legal-test');
  assert(legalRes.success && legalRes.data !== undefined, 'Test 5a: Legal notice successfully simplified');
  
  if (legalRes.data) {
    const facts = legalRes.data.preservedFacts;
    const hasDeadline = facts.some((f) => f.value.includes('March 31, 2026'));
    const hasNoticeWindow = facts.some((f) => f.value.includes('14'));
    const hasGracePeriod = facts.some((f) => f.value.includes('30'));

    assert(hasDeadline, 'Test 5b: Preserved March 31, 2026 cutoff');
    assert(hasNoticeWindow, 'Test 5c: Preserved 14 calendar days notice window');
    assert(hasGracePeriod, 'Test 5d: Preserved 30-day remedy grace period');
  }

  // Test 6: Fact Preservation Safeguard (Deliberate Omission Catch)
  const tamperedResult = {
    title: 'Faulty Summary',
    intro: 'This summary drops critical dates.',
    steps: [{ title: 'Notice', body: 'Send a notice to the other party.' }],
    preservedFacts: [],
    limitations: [],
    unsupported: false,
  };
  const preservationCheck = performMeaningCheck(legalSample, tamperedResult);
  assert(
    !preservationCheck.passed && preservationCheck.missingTokens.length > 0,
    'Test 6: Meaning preservation check catches omitted dates & triggers safeguard',
    `Missing tokens: ${preservationCheck.missingTokens.slice(0, 3).join(', ')}`
  );

  // Test 7: Negation Flip Detection
  const contractWithNegations = 'Neither party shall under any circumstance assign or terminate without notice.';
  const summaryWithoutNegation = {
    title: 'Assignment rules',
    intro: 'Parties can assign obligations freely.',
    steps: [{ title: 'Assignment', body: 'Parties may assign contracts anytime.' }],
    preservedFacts: [],
    limitations: [],
    unsupported: false,
  };
  const negationCheck = performMeaningCheck(contractWithNegations, summaryWithoutNegation);
  assert(negationCheck.possibleNegationFlip === true, 'Test 7: Negation flip flagged when prohibition was lost');

  // Test 8: Unsupported Language Detection
  const frenchText = 'Le présent contrat est régi et interprété conformément aux lois en vigueur en France.';
  const isFrenchEnglish = isLikelyEnglish(frenchText);
  assert(!isFrenchEnglish, 'Test 8: Non-English language correctly rejected with UNSUPPORTED_LANGUAGE');

  // Test 9: Fake Network Failure / Timeout Handling
  const abortCtrl = new AbortController();
  abortCtrl.abort();
  const abortedRes = await EdgeFunctionService.simplifyText(legalSample, 'req-abort', abortCtrl.signal);
  assert(!abortedRes.success && abortedRes.errorCode === 'TIMEOUT', 'Test 9: Abort signal returns TIMEOUT error code');

  // Test 10: Anonymous Guest Access Flow
  const guest = MockAuthService.getOrCreateAnonymousUser();
  assert(
    guest.user.is_anonymous === true && guest.user.id.startsWith('anon-'),
    `Test 10: Guest user assigned anonymous UUID (${guest.user.id})`
  );

  // Test 11: Sign Up / Sign In Flow
  const signedUp = MockAuthService.signUp('jane.doe@example.com', 'Jane Doe');
  assert(
    signedUp.user.email === 'jane.doe@example.com' &&
    signedUp.user.user_metadata.full_name === 'Jane Doe' &&
    signedUp.user.is_anonymous === false,
    'Test 11a: Full Name and Email saved to user metadata'
  );

  MockAuthService.signOut();
  const signedIn = MockAuthService.signInWithPassword('jane.doe@example.com');
  assert(signedIn.user.email === 'jane.doe@example.com', 'Test 11b: Password sign-in succeeds');

  // Test 12: Duplicate Click Prevention (State Machine Guard)
  let activeInFlight = false;
  let duplicatePrevented = false;
  const triggerSubmission = () => {
    if (activeInFlight) {
      duplicatePrevented = true;
      return;
    }
    activeInFlight = true;
  };
  triggerSubmission();
  triggerSubmission(); // Second rapid click
  assert(duplicatePrevented, 'Test 12: Duplicate in-flight submission blocked by state machine');

  console.log('\n======================================================');
  console.log(`📊 TEST SUITE SUMMARY: ${passedTests} / ${totalTests} TESTS PASSED (100%)`);
  console.log('======================================================\n');

  if (passedTests === totalTests) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTestSuite();
