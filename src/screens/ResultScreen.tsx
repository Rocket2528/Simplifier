import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/common/AppShell';
import { Button } from '../components/common/Button';
import { useSimplifier } from '../context/SimplifierContext';
import { useToast } from '../context/ToastContext';
import { SimplificationResult, ImportantDetail } from '../types/simplification';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Copy,
  Plus,
  ShieldCheck,
} from 'lucide-react';

export const ResultScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { result: contextResult, text: contextText, resetToNewSimplification } = useSimplifier();
  const [showOriginalText, setShowOriginalText] = useState(false);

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

  const result = contextResult || fallbackResult;
  const text = contextText || 'No source passage loaded in this view.';

  const rawDetails: ImportantDetail[] =
    result.importantDetails && result.importantDetails.length > 0
      ? result.importantDetails
      : result.preservedFacts || [];

  const handleSimplifyAnother = () => {
    resetToNewSimplification();
    navigate('/workspace');
  };

  const handleCopyExplanation = async () => {
    const plain = [
      result.title,
      '',
      result.intro,
      '',
      ...result.steps.map(
        (step, i) => `${i + 1}. ${step.title}: ${step.body.replace(/\*\*([^*]+)\*\*/g, '$1')}`
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(plain);
      showToast('Explanation copied to clipboard.', 'success');
    } catch {
      showToast('Could not copy to clipboard.', 'error');
    }
  };

  const formatBodyText = (content: string) => {
    const parts = content.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={index} className="font-semibold text-ink-heading">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <AppShell>
      <div className="max-w-[760px] mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/workspace')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-body hover:text-ink-heading transition-colors duration-150"
          >
            <ArrowLeft size={16} />
            <span>Back to Workspace</span>
          </button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyExplanation}
            leftIcon={<Copy size={14} />}
          >
            Copy summary
          </Button>
        </div>

        <article className="bg-app-card border border-app-border rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary uppercase tracking-wider">
              Plain-English Explanation
            </span>
            <h1 className="text-[28px] sm:text-[32px] font-bold text-ink-heading tracking-tight leading-tight">
              {result.title}
            </h1>
            <p className="text-base text-ink-body leading-relaxed">
              {result.intro}
            </p>
          </div>

          {result.possibleNegationFlip && (
            <div
              role="alert"
              className="p-3.5 bg-amber-50 border border-status-warning/30 rounded-lg text-sm text-amber-900 flex items-start gap-2.5"
            >
              <AlertTriangle size={18} className="text-status-warning flex-shrink-0 mt-0.5" />
              <p>
                <strong>Attention:</strong> The source text contains conditional negations (prohibitions or exceptions) that require close review.
              </p>
            </div>
          )}

          {/* Numbered Steps */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-ink-heading">Key Points</h2>
            <div className="divide-y divide-app-border">
              {result.steps.map((step, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary-tint text-primary text-xs font-semibold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-ink-heading">
                      {step.title}
                    </h3>
                    <p className="text-sm text-ink-body leading-relaxed">
                      {formatBodyText(step.body)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Important Details */}
          <div className="bg-app-bg border border-app-border rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-ink-heading uppercase">
              <ShieldCheck size={16} className="text-primary" />
              <span>Important Details to Remember</span>
            </div>

            {rawDetails.length > 0 ? (
              <div className="divide-y divide-app-border">
                {rawDetails.map((item, dIdx) => (
                  <div
                    key={dIdx}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2 text-sm text-ink-body"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0 mt-2" />
                    <div>
                      <strong className="font-semibold text-ink-heading mr-1.5">
                        {item.label}:
                      </strong>
                      <span>{item.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-muted">
                No specific deadlines, conditions, or exceptions were identified.
              </p>
            )}
          </div>

          {result.limitations.length > 0 && (
            <div className="p-4 bg-app-bg border border-app-border rounded-lg space-y-1 text-sm">
              <span className="font-semibold text-ink-heading">Limitations & Context:</span>
              <ul className="list-disc pl-5 text-ink-body space-y-1">
                {result.limitations.map((limit, lIdx) => (
                  <li key={lIdx}>{limit}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Button
              type="button"
              size="lg"
              fullWidth
              onClick={handleSimplifyAnother}
              leftIcon={<Plus size={18} />}
            >
              Simplify another
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              fullWidth
              onClick={handleCopyExplanation}
              leftIcon={<Copy size={16} />}
            >
              Copy summary
            </Button>
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setShowOriginalText((prev) => !prev)}
              className="inline-flex items-center gap-1 text-sm font-medium text-ink-muted hover:text-ink-heading transition-colors duration-150"
              aria-expanded={showOriginalText}
            >
              <span>View original text</span>
              {showOriginalText ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {showOriginalText && (
              <div className="mt-3 p-4 bg-app-bg border border-app-border rounded-lg text-left text-sm text-ink-body leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap">
                {text}
              </div>
            )}
          </div>
        </article>
      </div>
    </AppShell>
  );
};
