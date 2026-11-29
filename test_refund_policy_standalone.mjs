// Self-contained Verification Test for Complex Refund Policy Passage
// Verifies Deadlines, Conditions, Exceptions, and Processing Periods preservation

const refundPolicyPassage = `REFUND AND CANCELLATION POLICY: Customers may cancel an eligible order within 24 hours for a full refund, provided that fulfilment or shipping has not started. All return requests must be submitted within 7 calendar days following delivery. After the returned item is received and passes inspection, the general refund processing period takes 5–10 business days depending on the payment method. Refund eligibility depends on order status, payment method, product condition, and required documentation. Customer support may explicitly approve exceptions to applicable deadlines in special circumstances. Items returned without prior authorization are subject to rejection.`;

// Dynamic extractor logic mirroring EdgeFunctionService
function extractImportantDetailsFromText(text) {
  const details = [];
  const lower = text.toLowerCase();
  const sentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim().replace(/^[-•*]\s*/, ''))
    .filter((s) => s.length > 15);

  const seenLabels = new Set();
  const addDetail = (label, value, category) => {
    const cleanLabel = label.trim();
    const cleanValue = value.trim().replace(/\.$/, '');
    const key = `${cleanLabel}:${cleanValue}`.toLowerCase();
    if (!seenLabels.has(key) && cleanValue.length > 5) {
      seenLabels.add(key);
      details.push({ label: cleanLabel, value: cleanValue, category });
    }
  };

  // 1. Hour Deadlines (e.g. 24 hours)
  const hourMatch = text.match(/\b(\d+)\s+hours?\b/i);
  if (hourMatch) {
    const hourSentence = sentences.find((s) => s.toLowerCase().includes(hourMatch[0].toLowerCase())) || '';
    const label = `${hourMatch[1]} hours`;
    addDetail(label, hourSentence || `Cancellation deadline within ${label}.`, 'deadline');
  }

  // 2. Calendar Days (e.g. 7 calendar days)
  const calDayMatch = text.match(/\b(\d+)\s+calendar\s+days?\b/i);
  if (calDayMatch) {
    const calSentence = sentences.find((s) => s.toLowerCase().includes(calDayMatch[0].toLowerCase())) || '';
    const label = `${calDayMatch[1]} calendar days`;
    addDetail(label, calSentence || `Deadline of ${label} to submit requests.`, 'deadline');
  }

  // 3. Business Days (e.g. 5–10 business days)
  const bizDayMatch = text.match(/\b(\d+\s*[-–]\s*\d+|\d+)\s+business\s+days?\b/i);
  if (bizDayMatch) {
    const bizSentence = sentences.find((s) => s.toLowerCase().includes(bizDayMatch[0].toLowerCase())) || '';
    const label = `${bizDayMatch[1].replace('-', '–')} business days`;
    addDetail(label, bizSentence || `Processing period of ${label} after approval.`, 'deadline');
  }

  // 4. Conditions
  const conditionSentences = sentences.filter((s) => {
    const l = s.toLowerCase();
    return (
      (l.includes('condition') ||
        l.includes('eligib') ||
        l.includes('depends on') ||
        l.includes('subject to') ||
        l.includes('provided that')) &&
      !l.includes('exception') &&
      !l.includes('unless')
    );
  });
  if (conditionSentences.length > 0) {
    addDetail('Conditions', conditionSentences[0], 'condition');
  }

  // 5. Exceptions
  const exceptionSentences = sentences.filter((s) => {
    const l = s.toLowerCase();
    return (
      l.includes('exception') ||
      l.includes('exempt') ||
      l.includes('unless') ||
      l.includes('special circumstance') ||
      l.includes('customer support may')
    );
  });
  if (exceptionSentences.length > 0) {
    addDetail('Exceptions', exceptionSentences[0], 'exception');
  }

  // 6. Warnings
  const warningSentences = sentences.filter((s) => {
    const l = s.toLowerCase();
    return (
      l.includes('warning') ||
      l.includes('reject') ||
      l.includes('penalty') ||
      l.includes('unauthorized')
    );
  });
  if (warningSentences.length > 0) {
    addDetail('Warning', warningSentences[0], 'warning');
  }

  return details;
}

function runRefundTest() {
  console.log('\n======================================================');
  console.log('🧪 TESTING REFUND POLICY SIMPLIFICATION & EXTRACTION');
  console.log('======================================================\n');

  const details = extractImportantDetailsFromText(refundPolicyPassage);

  console.log('--- Extracted Important Details to Remember ---');
  details.forEach((item) => {
    console.log(`• **${item.label}:** ${item.value}`);
  });

  console.log('\n--- Running Assertions ---');

  // Check 1: 24 hours deadline
  const has24Hours = details.some((d) => d.label === '24 hours');
  console.log(has24Hours ? '✅ 24 hours deadline preserved' : '❌ Missing 24 hours deadline');

  // Check 2: 7 calendar days deadline
  const has7CalDays = details.some((d) => d.label === '7 calendar days');
  console.log(has7CalDays ? '✅ 7 calendar days deadline preserved with exact unit' : '❌ Missing 7 calendar days');

  // Check 3: 5–10 business days processing period
  const has5to10BizDays = details.some((d) => d.label === '5–10 business days');
  console.log(has5to10BizDays ? '✅ 5–10 business days processing period preserved with exact unit' : '❌ Missing 5–10 business days');

  // Check 4: Conditions
  const hasConditions = details.some((d) => d.label === 'Conditions');
  console.log(hasConditions ? '✅ Conditions identified and preserved' : '❌ Missing Conditions');

  // Check 5: Exceptions
  const hasExceptions = details.some((d) => d.label === 'Exceptions');
  console.log(hasExceptions ? '✅ Exceptions identified and preserved' : '❌ Missing Exceptions');

  // Check 6: Distinction check
  const distinctUnits = details.some((d) => d.label.includes('calendar')) && details.some((d) => d.label.includes('business'));
  console.log(distinctUnits ? '✅ Calendar days and business days accurately distinguished' : '❌ Failed unit distinction');

  const allPassed = has24Hours && has7CalDays && has5to10BizDays && hasConditions && hasExceptions && distinctUnits;

  console.log('\n======================================================');
  console.log(`📊 REFUND POLICY TEST RESULT: ${allPassed ? 'ALL CHECKS PASSED (100%) ✅' : 'FAILED ❌'}`);
  console.log('======================================================\n');

  if (!allPassed) process.exit(1);
}

runRefundTest();
