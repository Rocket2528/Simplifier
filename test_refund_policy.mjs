// Verification test for Complex Refund Policy Passage
// Verifies Deadlines, Conditions, Exceptions, and Processing Periods preservation

import { EdgeFunctionService } from './src/lib/edgeFunctionService.js';
import { performMeaningCheck } from './src/lib/preservation.js';

const refundPolicyPassage = `REFUND AND CANCELLATION POLICY: Customers may cancel an eligible order within 24 hours for a full refund, provided that fulfilment or shipping has not started. All return requests must be submitted within 7 calendar days following delivery. After the returned item is received and passes inspection, the general refund processing period takes 5–10 business days depending on the payment method. Refund eligibility depends on order status, payment method, product condition, and required documentation. Customer support may explicitly approve exceptions to applicable deadlines in special circumstances. Items returned without prior authorization are subject to rejection.`;

async function runRefundTest() {
  console.log('\n======================================================');
  console.log('🧪 TESTING REFUND POLICY SIMPLIFICATION & EXTRACTION');
  console.log('======================================================\n');

  const res = await EdgeFunctionService.simplifyText(refundPolicyPassage, 'test-refund-001');

  if (!res.success || !res.data) {
    console.error('❌ Simplification failed:', res.errorMessage);
    process.exit(1);
  }

  const data = res.data;
  console.log(`Title: ${data.title}`);
  console.log(`Intro: ${data.intro}\n`);

  console.log('--- Simplified Plain English Steps ---');
  data.steps.forEach((step, i) => {
    console.log(`${i + 1}. ${step.title}: ${step.body}`);
  });

  console.log('\n--- Important Details to Remember ---');
  const details = data.importantDetails || data.preservedFacts || [];
  details.forEach((item) => {
    console.log(`• [${item.label}]: ${item.value}`);
  });

  // Verification Assertions
  console.log('\n--- Running Assertions ---');

  // Check 1: 24 hours deadline
  const has24Hours = details.some((d) => d.label.includes('24 hours') || d.value.includes('24 hours'));
  console.log(has24Hours ? '✅ 24 hours deadline preserved' : '❌ Missing 24 hours deadline');

  // Check 2: 7 calendar days deadline (preserving calendar days)
  const has7CalDays = details.some((d) => d.label.includes('7 calendar days') || d.value.includes('7 calendar days'));
  console.log(has7CalDays ? '✅ 7 calendar days deadline preserved with exact unit' : '❌ Missing 7 calendar days');

  // Check 3: 5–10 business days processing period (preserving business days)
  const has5to10BizDays = details.some((d) =>
    (d.label.includes('5–10 business days') || d.label.includes('5-10 business days')) ||
    (d.value.includes('5–10 business days') || d.value.includes('5-10 business days'))
  );
  console.log(has5to10BizDays ? '✅ 5–10 business days processing period preserved with exact unit' : '❌ Missing 5–10 business days');

  // Check 4: Conditions
  const hasConditions = details.some((d) =>
    d.label.toLowerCase().includes('condition') || d.value.toLowerCase().includes('eligibility depends')
  );
  console.log(hasConditions ? '✅ Conditions identified and preserved' : '❌ Missing Conditions');

  // Check 5: Exceptions
  const hasExceptions = details.some((d) =>
    d.label.toLowerCase().includes('exception') || d.value.toLowerCase().includes('approve exceptions')
  );
  console.log(hasExceptions ? '✅ Exceptions identified and preserved' : '❌ Missing Exceptions');

  // Check 6: Meaning Check
  const check = performMeaningCheck(refundPolicyPassage, data);
  console.log(check.passed ? '✅ Meaning preservation check PASSED' : '❌ Meaning preservation check FAILED');

  const allPassed = has24Hours && has7CalDays && has5to10BizDays && hasConditions && hasExceptions && check.passed;

  console.log('\n======================================================');
  console.log(`📊 REFUND POLICY TEST RESULT: ${allPassed ? 'ALL CHECKS PASSED ✅' : 'FAILED ❌'}`);
  console.log('======================================================\n');

  if (!allPassed) process.exit(1);
}

runRefundTest();
