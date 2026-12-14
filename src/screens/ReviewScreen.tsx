import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/common/AppShell';
import { Button } from '../components/common/Button';
import { useSimplifier } from '../context/SimplifierContext';
import { useToast } from '../context/ToastContext';
import { MAX_CHAR_LIMIT } from '../lib/constants';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Scissors,
  SlidersHorizontal,
} from 'lucide-react';

export const ReviewScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { text: contextText, trimTextToLimit, clearDraft, startSimplification } = useSimplifier();
  const [copied, setCopied] = useState(false);
  const [isTrimming, setIsTrimming] = useState(false);

  const fallbackSample =
    'The Tenant hereby covenants with the Landlord that the Lessee shall observe, perform, and adhere to all stipulated convenances herein described, including quarterly upkeep, baseline mechanical preservation, routine thermal HVAC recalibration, and certified periodic inspections. In the event of any alleged failure or contractual breach, the non-breaching party must provide official written notice within 14 calendar days of discovery. '.repeat(
      7
    );

  const text = contextText || fallbackSample;

  const charCount = text.length;
  const excessChars = Math.max(0, charCount - MAX_CHAR_LIMIT);
  const percentage = Math.round((charCount / MAX_CHAR_LIMIT) * 100);

  const validPortion = text.slice(0, MAX_CHAR_LIMIT);
  const excessPortion = text.slice(MAX_CHAR_LIMIT);

  const handleCopyExcess = async () => {
    try {
      await navigator.clipboard.writeText(excessPortion);
      setCopied(true);
      showToast('Excess text copied.', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('Could not access clipboard.', 'error');
    }
  };

  const handleTrimAndContinue = async () => {
    if (isTrimming) return;
    setIsTrimming(true);
    trimTextToLimit();
    const success = await startSimplification(validPortion);
    setIsTrimming(false);
    if (success) {
      showToast('Trimmed and simplified.', 'success');
      navigate('/result');
    } else {
      navigate('/workspace');
    }
  };

  const handleEditManually = () => {
    navigate('/workspace');
  };

  const handleClearDraft = () => {
    clearDraft();
    navigate('/workspace');
  };

  return (
    <AppShell>
      <div className="max-w-[760px] mx-auto space-y-6">
        <button
          type="button"
          onClick={() => navigate('/workspace')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-body hover:text-ink-heading transition-colors duration-150"
        >
          <ArrowLeft size={16} />
          <span>Back to Workspace</span>
        </button>

        <div className="bg-app-card border border-app-border rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-primary-tint text-primary text-xs font-semibold">
              <SlidersHorizontal size={13} />
              <span>Character Limit Check</span>
            </span>

            <h1 className="text-[28px] sm:text-[32px] font-bold text-ink-heading tracking-tight">
              Trim text to continue
            </h1>
            <p className="text-base text-ink-body leading-relaxed">
              Your input exceeds the {MAX_CHAR_LIMIT.toLocaleString()}-character limit by{' '}
              <strong className="text-ink-heading font-semibold">
                {excessChars.toLocaleString()} characters
              </strong>
              . Trim the highlighted ending to proceed.
            </p>
          </div>

          <div className="border border-app-border rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-app-border bg-app-bg">
              <div className="flex items-center gap-2 text-xs font-medium text-ink-heading">
                <FileText size={15} className="text-ink-muted" />
                <span>Pasted text</span>
              </div>
              <span className="text-xs font-semibold text-ink-heading">
                {charCount.toLocaleString()} / {MAX_CHAR_LIMIT.toLocaleString()}
              </span>
            </div>

            <div className="p-4 max-h-[340px] overflow-y-auto space-y-3 text-sm leading-relaxed">
              <div className="text-ink-body whitespace-pre-wrap">
                {validPortion.length > 500
                  ? validPortion.slice(0, 320) + '\n\n...\n\n' + validPortion.slice(-180)
                  : validPortion}
              </div>

              {excessChars > 0 && (
                <div className="bg-red-50 border border-status-error/30 rounded-lg p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-status-error">
                    <span>Excess Text ({excessChars} chars)</span>
                    <button
                      type="button"
                      onClick={handleCopyExcess}
                      className="inline-flex items-center gap-1 underline"
                      aria-label="Copy excess text"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <div className="text-status-error text-xs leading-relaxed whitespace-pre-wrap">
                    {excessPortion.length > 300 ? excessPortion.slice(0, 280) + '...' : excessPortion}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between px-4 py-2.5 border-t border-app-border bg-app-bg text-xs text-ink-muted">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-primary" />
                <span>Draft preserved</span>
              </div>
              <span className="font-semibold text-ink-heading">{percentage}% of maximum</span>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              fullWidth
              size="lg"
              onClick={handleTrimAndContinue}
              isLoading={isTrimming}
              leftIcon={<Scissors size={18} />}
            >
              Trim to fit &amp; simplify
            </Button>

            <div className="flex items-center justify-center gap-3 text-sm">
              <button
                type="button"
                onClick={handleEditManually}
                className="text-ink-body hover:text-ink-heading font-medium transition-colors duration-150"
              >
                Edit manually
              </button>
              <span className="text-app-border">·</span>
              <button
                type="button"
                onClick={handleClearDraft}
                className="text-ink-body hover:text-status-error font-medium transition-colors duration-150"
              >
                Clear draft
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
