import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/common/AppShell';
import { Button } from '../components/common/Button';
import { useSimplifier } from '../context/SimplifierContext';
import { useToast } from '../context/ToastContext';
import { SimplificationResult, ImportantDetail, ReadingLevel } from '../types/simplification';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Copy,
  Plus,
  ShieldCheck,
} from 'lucide-react';

function highlightFacts(content: string, extraTerms: string[]): React.ReactNode {
  const baseTerms = extraTerms.map((t) => t.trim()).filter((t) => t.length >= 2);
  const dynamicMatches =
    content.match(
      /\b(?:\d+\s+(?:calendar\s+)?days?|30-day|March\s+31,\s+2026|[A-Z][a-z]+\s+\d{1,2},\s+\d{4}|\$\d[\d,.]*|\d+(?:\.\d+)?%)\b/g
    ) || [];

  const allTerms = Array.from(new Set([...baseTerms, ...dynamicMatches])).sort(
    (a, b) => b.length - a.length
  );

  if (allTerms.length === 0) return content;

  const escaped = allTerms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = content.split(regex);

  return parts.map((part, idx) => {
    const isMatch = allTerms.some((term) => term.toLowerCase() === part.toLowerCase());
    if (isMatch) {
      return (
        <mark
          key={idx}
          className="bg-brand-yellow text-brand-ink px-1 py-0.5 rounded font-medium"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const ResultScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    result: contextResult,
    text: contextText,
    level,
    setLevel,
    resetToNewSimplification,
  } = useSimplifier();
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
  const text =
    contextText ||
    'The Lessee shall remit quarterly maintenance assessments within 14 calendar days of written notice prior to cure-period expiration on March 31, 2026.';

  const rawDetails: ImportantDetail[] =
    result.importantDetails && result.importantDetails.length > 0
      ? result.importantDetails
      : result.preservedFacts || [];

  const factValues = rawDetails.map((d) => d.value);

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
    const clean = content.replace(/\*\*([^*]+)\*\*/g, '$1');
    return highlightFacts(clean, factValues);
  };

  return (
    <AppShell>
      <div className="max-w-[780px] mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/workspace')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-heading hover:underline"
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

        <h1 className="font-serif text-[32px] sm:text-[40px] text-ink-heading tracking-tight leading-tight">
          {result.title}
        </h1>

        {/* Before Card: Cream with Ink Border & 5px Hard Offset Shadow */}
        <section
          aria-label="Original passage"
          className="bg-brand-cream text-brand-ink border-[1.5px] border-brand-ink rounded-xl p-5 shadow-[5px_5px_0_var(--brand-ink)]"
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
            BEFORE
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {highlightFacts(text, factValues)}
          </p>
        </section>

        {/* After Card: Ink Background with Yellow Accent Text & Level Switcher */}
        <section
          aria-label="Simplified explanation"
          className="bg-[var(--after-bg)] text-[var(--after-text)] border-[1.5px] border-[var(--after-border)] rounded-xl p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-yellow">
              AFTER · {level.toUpperCase()}
            </span>

            <div
              role="group"
              aria-label="Reading level"
              className="flex flex-wrap gap-2"
            >
              {(['Simple', 'Standard', 'Detailed'] as ReadingLevel[]).map((option) => {
                const active = level === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setLevel(option)}
                    aria-pressed={active}
                    className={`px-3.5 py-1 text-xs font-semibold rounded-full transition-colors duration-150 ${
                      active
                        ? 'bg-brand-yellow text-brand-ink'
                        : 'border border-[var(--after-border)] text-[var(--after-text)] hover:border-brand-yellow'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-base leading-relaxed font-medium">
            {highlightFacts(result.intro, factValues)}
          </p>

          <div className="divide-y divide-[var(--after-border)]">
            {result.steps.map((step, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-brand-yellow text-brand-ink text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold text-brand-yellow">
                    {step.title}
                  </h2>
                  <p className="text-sm text-[var(--after-text)] leading-relaxed">
                    {formatBodyText(step.body)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {result.possibleNegationFlip && (
          <div
            role="alert"
            className="p-3.5 bg-brand-pale border-[1.5px] border-brand-ink rounded-xl text-sm text-brand-ink flex items-start gap-2.5"
          >
            <AlertTriangle size={18} className="flex-shrink-0 mt-0.5" />
            <p>
              <strong>Attention:</strong> The source text contains conditional negations (prohibitions or exceptions) that require close review.
            </p>
          </div>
        )}

        {/* Key Facts Card */}
        <div className="bg-app-card border-[1.5px] border-app-border rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-ink-heading uppercase">
            <span className="w-6 h-6 rounded-lg bg-brand-yellow text-brand-ink flex items-center justify-center">
              <ShieldCheck size={14} />
            </span>
            <span>Important Details to Remember</span>
          </div>

          {rawDetails.length > 0 ? (
            <div className="divide-y divide-app-border">
              {rawDetails.map((item, dIdx) => (
                <div
                  key={dIdx}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2 text-sm text-ink-heading"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-yellow border border-brand-ink flex-shrink-0 mt-2" />
                  <div>
                    <strong className="font-semibold mr-1.5">{item.label}:</strong>
                    <mark className="bg-brand-yellow text-brand-ink px-1 py-0.5 rounded font-medium">
                      {item.value}
                    </mark>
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

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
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

        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowOriginalText((prev) => !prev)}
            className="inline-flex items-center gap-1 text-sm font-medium text-ink-muted hover:text-ink-heading"
            aria-expanded={showOriginalText}
          >
            <span>Toggle full original text</span>
            {showOriginalText ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          {showOriginalText && (
            <div className="mt-3 p-4 bg-app-card border border-app-border rounded-xl text-left text-sm text-ink-heading leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap">
              {text}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};
