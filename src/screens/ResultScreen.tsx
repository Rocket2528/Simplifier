import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/common/Header';
import { Button } from '../components/common/Button';
import { useSimplifier } from '../context/SimplifierContext';
import { SimplificationResult, ImportantDetail } from '../types/simplification';
import { ShieldCheck, Plus, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';

export const ResultScreen: React.FC = () => {
  const navigate = useNavigate();
  const { result: contextResult, text: contextText, resetToNewSimplification } = useSimplifier();
  const [showOriginalText, setShowOriginalText] = useState(false);

  // Fallback demo result matching Figma frame if user navigates directly to /result
  const fallbackResult: SimplificationResult = {
    title: 'How this agreement ends if there is a contract problem',
    intro:
      'If you break an agreement rule before the spring 2026 cutoff, the other party cannot simply cancel right away. They must follow a strict two-step notice schedule:',
    steps: [
      {
        title: 'Written Notice Requirement',
        body: 'They must send an official written warning within **14 calendar days** of finding the issue.',
      },
      {
        title: 'Cure Window',
        body: 'You receive exactly **30 days** from that notice to resolve the issue before any cancellation takes effect.',
      },
      {
        title: 'Active Window Limitation',
        body: 'This policy exclusively governs actions prior to **March 31, 2026**.',
      },
    ],
    importantDetails: [
      { label: 'Strict deadline', value: 'March 31, 2026', category: 'deadline' },
      { label: 'Written notice window', value: '14 calendar days from discovery', category: 'deadline' },
      { label: 'Remedy grace period', value: '30 days to rectify condition before cancellation', category: 'deadline' },
      { label: 'Conditions', value: 'Tenant must maintain operational liability indemnification and certified inspections.', category: 'condition' },
    ],
    preservedFacts: [
      { label: 'Strict deadline', value: 'March 31, 2026' },
      { label: 'Written notice window', value: '14 calendar days' },
      { label: 'Remedy grace period', value: '30 days' },
    ],
    limitations: [],
    unsupported: false,
    possibleNegationFlip: false,
  };

  // Check for demo=refund query parameter for testing
  const isRefundDemo = typeof window !== 'undefined' && window.location.search.includes('demo=refund');

  const refundDemoResult: SimplificationResult = {
    title: 'Plain-English Breakdown of Refund & Return Policy',
    intro:
      'Here is an easy-to-understand summary of how cancellations, returns, and refunds work under this policy, including required deadlines and conditions:',
    steps: [
      {
        title: 'Order Cancellation Window',
        body: 'You can cancel an eligible order within **24 hours** for a full refund, provided order fulfillment or shipping has not yet started.',
      },
      {
        title: 'Return Request Period',
        body: 'If your item has already been delivered, you must submit a formal return request within **7 calendar days** of delivery.',
      },
      {
        title: 'Inspection & Refund Processing',
        body: 'Once the returned item is received and inspected, approved refunds are generally issued to your original payment method within **5–10 business days**.',
      },
    ],
    importantDetails: [
      {
        label: '24 hours',
        value: 'Cancellation deadline for eligible full refunds, provided fulfilment or shipping has not started.',
        category: 'deadline',
      },
      {
        label: '7 calendar days',
        value: 'Deadline to submit a return request after delivery.',
        category: 'deadline',
      },
      {
        label: '5–10 business days',
        value: 'General refund processing period after approval and inspection.',
        category: 'deadline',
      },
      {
        label: 'Conditions',
        value: 'Refund eligibility depends on order status, payment method, product condition, and required documentation.',
        category: 'condition',
      },
      {
        label: 'Exceptions',
        value: 'Customer support may explicitly approve exceptions to applicable deadlines.',
        category: 'exception',
      },
      {
        label: 'Warning',
        value: 'Items returned without prior authorization are subject to rejection.',
        category: 'warning',
      },
    ],
    preservedFacts: [],
    limitations: [],
    unsupported: false,
    possibleNegationFlip: false,
  };

  const result = isRefundDemo ? refundDemoResult : (contextResult || fallbackResult);
  const text = isRefundDemo
    ? 'REFUND AND CANCELLATION POLICY: Customers may cancel an eligible order within 24 hours for a full refund, provided that fulfilment or shipping has not started...'
    : (contextText || 'DEFAULT & REMEDIES NOTICE: The Tenant hereby covenants with the Landlord...');

  // Extract details list supporting both importantDetails and preservedFacts
  const rawDetails: ImportantDetail[] =
    result.importantDetails && result.importantDetails.length > 0
      ? result.importantDetails
      : result.preservedFacts || [];

  const handleNewSimplification = () => {
    resetToNewSimplification();
    navigate('/');
  };

  // Helper to render markdown bolding (**bold text**) in step bodies
  const formatBodyText = (content: string) => {
    const parts = content.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={index} className="font-bold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center py-6 px-4">
      <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 flex flex-col min-h-[850px] relative pb-8">
        <Header
          showBack
          onBack={() => navigate('/')}
          title="EXPLANATION"
          rightAction={
            <div className="flex items-center gap-2 text-slate-400">
              {/* TODO: Add Share and More Actions menu in future release as defined in PRD */}
            </div>
          }
        />

        <div className="p-6 flex-1 flex flex-col justify-between overflow-y-auto space-y-6">
          <div className="space-y-6">
            {/* Top Eyebrow Badge */}
            <div>
              <div className="flex items-center gap-1.5 text-primary-600 font-semibold text-xs mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-600" />
                <span>Plain English Summary</span>
              </div>

              {/* Large Headline */}
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-snug mb-3">
                {result.title}
              </h1>

              {/* Intro Paragraph */}
              <p className="text-sm text-slate-600 leading-relaxed">
                {result.intro}
              </p>
            </div>

            {/* Possible Negation Flip Banner */}
            {result.possibleNegationFlip && (
              <div
                role="alert"
                className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2"
              >
                <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <p>
                  <strong>Attention:</strong> The source text contains conditional negations (prohibitions or exceptions) that may require close review.
                </p>
              </div>
            )}

            {/* Numbered Steps */}
            <div className="space-y-4">
              {result.steps.map((step, idx) => (
                <div key={idx} className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary-50 text-primary-600 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <div className="flex-1 space-y-1">
                      <h2 className="text-sm font-bold text-slate-900">
                        {step.title}
                      </h2>
                      <p className="text-xs text-slate-600 leading-relaxed font-sans">
                        {formatBodyText(step.body)}
                      </p>
                    </div>
                  </div>
                  {idx < result.steps.length - 1 && (
                    <div className="border-t border-slate-100 ml-9" />
                  )}
                </div>
              ))}
            </div>

            {/* Dedicated Section: Important Details to Remember */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-sm space-y-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
                <ShieldCheck size={16} className="text-primary-600" />
                <span>IMPORTANT DETAILS TO REMEMBER</span>
              </div>

              {rawDetails.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {rawDetails.map((item, dIdx) => (
                    <div
                      key={dIdx}
                      className="py-2.5 flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-600 flex-shrink-0 mt-1.5" />
                      <div className="flex-1">
                        <strong className="font-bold text-slate-900 mr-1.5">
                          {item.label}:
                        </strong>
                        <span className="font-sans text-slate-700">
                          {item.value}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-center text-xs text-slate-400">
                  No specific deadlines, conditions, or exceptions were identified in this passage.
                </div>
              )}
            </div>

            {/* Limitations Notice */}
            {result.limitations.length > 0 && (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
                <span className="font-bold text-slate-700">Limitations & Context:</span>
                <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                  {result.limitations.map((limit, lIdx) => (
                    <li key={lIdx}>{limit}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Bottom Actions */}
          <div className="pt-6 space-y-4">
            <Button
              fullWidth
              size="lg"
              onClick={handleNewSimplification}
              leftIcon={<Plus size={18} />}
            >
              New Simplification
            </Button>

            {/* Expandable Original Text Section */}
            <div className="text-center">
              <button
                type="button"
                onClick={() => setShowOriginalText((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors py-1 cursor-pointer"
                aria-expanded={showOriginalText}
              >
                <span>View original text</span>
                {showOriginalText ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>

              {showOriginalText && (
                <div className="mt-3 p-4 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs text-slate-700 leading-relaxed font-sans max-h-48 overflow-y-auto whitespace-pre-wrap">
                  {text || 'No source text in memory.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
