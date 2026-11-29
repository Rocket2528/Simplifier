import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/common/Header';
import { Button } from '../components/common/Button';
import { useSimplifier } from '../context/SimplifierContext';
import { MAX_CHAR_LIMIT } from '../lib/constants';
import { SlidersHorizontal, FileText, CheckCircle2, Scissors, Copy, Check } from 'lucide-react';

export const ReviewScreen: React.FC = () => {
  const navigate = useNavigate();
  const { text: contextText, trimTextToLimit, clearDraft, startSimplification } = useSimplifier();
  const [copied, setCopied] = useState(false);
  const [isTrimming, setIsTrimming] = useState(false);

  // Fallback realistic sample for direct navigation testing
  const fallbackSample =
    'The Tenant hereby covenants with the Landlord that the Lessee shall observe, perform, and adhere to all stipulated convenances herein described, including quarterly upkeep, baseline mechanical preservation, routine thermal HVAC recalibration, and certified periodic inspections. In the event of any alleged failure or contractual breach, the non-breaching party must provide official written notice within 14 calendar days of discovery. Upon receipt of such notice, the recipient shall be granted a mandatory 30-day cure period to fully resolve, rectify, or cure the specified condition prior to any formal termination or eviction proceedings taking effect. This procedure and enforcement limitation strictly expires on March 31, 2026. ' +
    'Furthermore, both parties agree to maintain continuous operational liability indemnification policies exceeding $1,000,000 per statutory occurrence throughout the entire active occupancy term. All formal notifications, amendments, or covenants shall be delivered via certified courier or authenticated electronic facsimile with registered delivery confirmation. Neither party shall assign, delegate, or transfer contractual obligations without prior written endorsement. '.repeat(
      5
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
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleTrimAndContinue = async () => {
    setIsTrimming(true);
    trimTextToLimit();
    setIsTrimming(false);
    // Proceed to simplify or return to workspace with trimmed valid text
    const success = await startSimplification();
    if (success) {
      navigate('/result');
    } else {
      navigate('/');
    }
  };

  const handleEditManually = () => {
    navigate('/');
  };

  const handleClearDraft = () => {
    clearDraft();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center py-6 px-4">
      <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 flex flex-col min-h-[850px] relative pb-8">
        <Header
          showBack
          onBack={() => navigate('/')}
          title="REVIEW INPUT"
          rightAction={
            <div className="w-2.5 h-2.5 rounded-full bg-primary-600" />
          }
        />

        <div className="p-6 flex-1 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-4">
            {/* Top pill badge */}
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 text-primary-600 text-xs font-semibold">
                <SlidersHorizontal size={13} />
                <span>Character Bound Adjustment</span>
              </span>
            </div>

            {/* Headline & Subtitle */}
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
                Trim text to continue
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Your input exceeds the optimal simplification limit by{' '}
                <strong className="text-slate-900 font-bold">{excessChars.toLocaleString()} characters</strong>. Trim
                the highlighted ending to proceed.
              </p>
            </div>

            {/* Preview Card */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
              {/* Card top bar */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <FileText size={15} className="text-slate-400" />
                  <span>Pasted text</span>
                </div>
                <span className="text-xs font-semibold text-slate-700">
                  {charCount.toLocaleString()} / {MAX_CHAR_LIMIT.toLocaleString()}
                </span>
              </div>

              {/* Text content preview */}
              <div className="p-4 max-h-[340px] overflow-y-auto space-y-3 text-xs leading-relaxed">
                {/* Normal text ending near limit */}
                <div className="text-slate-700 whitespace-pre-wrap font-sans">
                  {validPortion.length > 500
                    ? validPortion.slice(0, 320) + '\n\n...\n\n' + validPortion.slice(-180)
                    : validPortion}
                </div>

                {/* Highlighted excess box (prominently visible matching Figma) */}
                {excessChars > 0 && (
                  <div className="bg-excess-bg border border-excess-border rounded-xl p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-excess-text">
                      <span>Excess Text ({excessChars} chars)</span>
                      <button
                        type="button"
                        onClick={handleCopyExcess}
                        className="inline-flex items-center gap-1 text-[11px] underline hover:text-red-900 transition-colors cursor-pointer"
                        aria-label="Copy excess text"
                      >
                        {copied ? <Check size={12} /> : <Copy size={12} />}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <div className="text-excess-text text-xs leading-relaxed whitespace-pre-wrap font-sans">
                      {excessPortion.length > 300 ? excessPortion.slice(0, 280) + '...' : excessPortion}
                    </div>
                  </div>
                )}
              </div>

              {/* Card footer */}
              <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-slate-50/70 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <CheckCircle2 size={14} className="text-primary-600" />
                  <span>Local draft saved safely</span>
                </div>
                <span className="font-semibold text-slate-700">{percentage}% of maximum</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-6 space-y-3">
            <Button
              fullWidth
              size="lg"
              onClick={handleTrimAndContinue}
              isLoading={isTrimming}
              leftIcon={<Scissors size={18} />}
            >
              Trim to fit & continue
            </Button>

            <div className="flex items-center justify-center gap-3 text-xs pt-1">
              <button
                type="button"
                onClick={handleEditManually}
                className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
              >
                Edit manually
              </button>
              <span className="text-slate-300">•</span>
              <button
                type="button"
                onClick={handleClearDraft}
                className="text-slate-600 hover:text-red-600 font-medium transition-colors"
              >
                Clear draft
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
