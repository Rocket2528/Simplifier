import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/common/AppShell';
import { Button } from '../components/common/Button';
import { useSimplifier } from '../context/SimplifierContext';
import { useToast } from '../context/ToastContext';
import { EXAMPLE_SNIPPETS, MAX_CHAR_LIMIT, MIN_CHAR_LIMIT } from '../lib/constants';
import { ReadingLevel, SimplificationResult } from '../types/simplification';
import { AlertCircle, Copy, ExternalLink, RotateCcw, Upload } from 'lucide-react';

const DEFAULT_SAMPLE_TEXT = EXAMPLE_SNIPPETS[0].text;
const MAX_UPLOAD_BYTES = 512 * 1024; // 512 KB

const DEFAULT_SAMPLE_RESULT: SimplificationResult = {
  title: 'Lease Default Notice & 30-Day Cure Window',
  intro:
    'Your landlord requires routine maintenance and gives you a 30-day window to fix any reported issue after written notice, before any termination can happen. This policy ends on March 31, 2026.',
  steps: [
    {
      title: '14-Day Written Notice',
      body: 'If either side finds a problem, they must send an official written warning within **14 calendar days** of discovering it.',
    },
    {
      title: '30-Day Cure Period',
      body: 'Once notice is received, you have **30 days** to fix the issue before eviction or termination steps can begin.',
    },
    {
      title: 'Routine Upkeep & Expiration',
      body: 'Keep up with quarterly maintenance, HVAC checks, and inspections. These enforcement rules expire on **March 31, 2026**.',
    },
  ],
  preservedFacts: [
    { label: 'Notice window', value: '14 calendar days', category: 'deadline' },
    { label: 'Cure period', value: '30-day', category: 'deadline' },
    { label: 'Expiration date', value: 'March 31, 2026', category: 'deadline' },
  ],
  limitations: [],
  unsupported: false,
};

function highlightKeyTerms(content: string, extraTerms: string[]): React.ReactNode {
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
          className="bg-primary-tint text-primary px-1 py-0.5 rounded font-medium"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function stripMarkdownBold(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1');
}

export const WorkspaceScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    text,
    setText,
    level,
    setLevel,
    result,
    startSimplification,
    retryCurrent,
    clearError,
    isLoading,
    errorCode,
    errorMessage,
  } = useSimplifier();

  const [hasInitializedSample, setHasInitializedSample] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  // Pre-fill one realistic sample on initial load
  useEffect(() => {
    if (!hasInitializedSample && !text.trim() && !result) {
      setText(DEFAULT_SAMPLE_TEXT);
      setHasInitializedSample(true);
    }
  }, [hasInitializedSample, text, result, setText]);

  const activeOriginalText = text.trim() || DEFAULT_SAMPLE_TEXT;
  const activeResult = result || DEFAULT_SAMPLE_RESULT;

  useEffect(() => {
    setCheckedItems({});
  }, [activeResult.title, activeResult.intro]);

  const keyTerms = useMemo(() => {
    const facts = activeResult.preservedFacts || activeResult.importantDetails || [];
    return facts.map((f) => f.value);
  }, [activeResult]);

  const checklistItems = useMemo(() => {
    const stepActions = activeResult.steps.map(
      (s) => `${s.title}: ${stripMarkdownBold(s.body)}`
    );
    if (stepActions.length > 0) return stepActions;
    return [activeResult.intro];
  }, [activeResult]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setValidationError(null);
    clearError();

    if (file.size > MAX_UPLOAD_BYTES) {
      const msg = 'File is too large. Please upload a text file under 512 KB.';
      setValidationError(msg);
      showToast(msg, 'error');
      return;
    }

    try {
      const content = await file.text();
      if (!content.trim()) {
        const msg = 'The selected file is empty.';
        setValidationError(msg);
        showToast(msg, 'error');
        return;
      }
      setText(content);
      showToast(`Loaded "${file.name}".`, 'success');
    } catch {
      const msg = 'Could not read that file. Please upload a plain text file (.txt, .md, .csv).';
      setValidationError(msg);
      showToast(msg, 'error');
    }
  };

  const handleSimplifyClick = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isLoading) return;

    setValidationError(null);
    const trimmed = text.trim();

    if (!trimmed) {
      setValidationError('Please paste text or upload a file before simplifying.');
      return;
    }

    if (trimmed.length < MIN_CHAR_LIMIT) {
      setValidationError(`Please enter at least ${MIN_CHAR_LIMIT} characters so we have enough context.`);
      return;
    }

    if (text.length > MAX_CHAR_LIMIT) {
      navigate('/review');
      return;
    }

    const ok = await startSimplification(trimmed, level);
    if (ok) {
      showToast('Simplification complete and saved to history.', 'success');
    } else {
      showToast('Simplification failed. Review the message and try again.', 'error');
    }
  };

  const handleCopySummary = async () => {
    const summaryText = [
      activeResult.title,
      '',
      activeResult.intro,
      '',
      ...activeResult.steps.map(
        (s, i) => `${i + 1}. ${s.title}: ${stripMarkdownBold(s.body)}`
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      showToast('Simplified summary copied to clipboard.', 'success');
    } catch {
      showToast('Could not access clipboard. Please copy manually.', 'error');
    }
  };

  const toggleCheck = (index: number) => {
    setCheckedItems((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <AppShell>
      <div className="max-w-[760px] mx-auto space-y-8">
        {/* Heading & Input Form */}
        <section className="space-y-4">
          <div className="space-y-1.5">
            <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-ink-heading leading-tight">
              Paste something confusing. Get it in plain words.
            </h1>
            <p className="text-base text-ink-body">
              Paste text directly or upload a plain-text document to translate jargon while preserving key dates and numbers.
            </p>
          </div>

          <form onSubmit={handleSimplifyClick} className="space-y-4" noValidate>
            <div className="bg-app-card border border-app-border rounded-xl overflow-hidden focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 transition-colors duration-150">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-app-border bg-app-bg">
                <label
                  htmlFor="source-passage-input"
                  className="text-sm font-medium text-ink-heading"
                >
                  Original text
                </label>
                <div className="flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.md,.csv,.json,.log,text/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    aria-label="Upload text document"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline disabled:opacity-50"
                  >
                    <Upload size={14} />
                    <span>Upload file</span>
                  </button>
                  {text.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setText('');
                        setValidationError(null);
                      }}
                      disabled={isLoading}
                      className="text-xs font-medium text-ink-muted hover:text-ink-heading transition-colors duration-150"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <textarea
                id="source-passage-input"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (validationError) setValidationError(null);
                  if (errorCode) clearError();
                }}
                placeholder="Paste a contract, medical report, bank letter or policy…"
                rows={6}
                disabled={isLoading}
                className="w-full p-4 text-base sm:text-sm leading-relaxed text-ink-heading bg-app-card placeholder:text-ink-muted resize-y focus:outline-none"
              />

              <div className="flex items-center justify-between px-4 py-2 border-t border-app-border text-xs">
                <span
                  className={
                    text.length > MAX_CHAR_LIMIT
                      ? 'text-status-error font-semibold'
                      : 'text-ink-muted'
                  }
                >
                  {text.length.toLocaleString()} / {MAX_CHAR_LIMIT.toLocaleString()} characters
                </span>
                <span className="text-ink-muted hidden sm:inline">
                  Supports .txt, .md, .csv, .json
                </span>
              </div>
            </div>

            {validationError && (
              <p role="alert" className="text-sm text-status-error flex items-center gap-1.5">
                <AlertCircle size={15} />
                <span>{validationError}</span>
              </p>
            )}

            {errorCode && (
              <div
                role="alert"
                className="p-4 rounded-xl border border-status-error/30 bg-red-50 text-sm text-status-error flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  <span>{errorMessage || 'Unable to simplify this passage right now.'}</span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => retryCurrent()}
                    leftIcon={<RotateCcw size={14} />}
                  >
                    Try again
                  </Button>
                </div>
              </div>
            )}

            {/* Controls: Reading Level + Simplify Button */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div
                role="group"
                aria-label="Simplification level"
                className="inline-flex rounded-lg border border-app-border bg-app-card p-1 self-start"
              >
                {(['Simple', 'Detailed', 'Beginner'] as ReadingLevel[]).map((option) => {
                  const active = level === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setLevel(option)}
                      aria-pressed={active}
                      disabled={isLoading}
                      className={`px-3.5 h-9 text-sm font-medium rounded-md transition-colors duration-150 ${
                        active
                          ? 'bg-primary text-white'
                          : 'text-ink-body hover:text-ink-heading'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                disabled={isLoading}
              >
                {isLoading ? 'Simplifying...' : 'Simplify'}
              </Button>
            </div>
          </form>
        </section>

        {/* Results Section (Skeleton while loading, Two-Column Comparison when ready) */}
        <section aria-label="Simplification results" className="space-y-4">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-busy="true">
              <div className="bg-app-card border border-app-border rounded-xl p-5 space-y-3 animate-pulse">
                <div className="h-3 w-20 bg-slate-200 rounded" />
                <div className="h-3 w-full bg-slate-200 rounded" />
                <div className="h-3 w-5/6 bg-slate-200 rounded" />
                <div className="h-3 w-4/6 bg-slate-200 rounded" />
              </div>
              <div className="bg-app-card border border-app-border rounded-xl p-5 space-y-3 animate-pulse">
                <div className="h-3 w-24 bg-slate-200 rounded" />
                <div className="h-3 w-full bg-slate-200 rounded" />
                <div className="h-3 w-11/12 bg-slate-200 rounded" />
                <div className="h-3 w-3/4 bg-slate-200 rounded" />
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-semibold text-ink-heading">
                  {activeResult.title}
                </h2>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopySummary}
                    leftIcon={<Copy size={14} />}
                  >
                    Copy
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/result')}
                    rightIcon={<ExternalLink size={14} />}
                  >
                    Full view
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-app-card border border-app-border rounded-xl p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-3">
                    Original
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-body whitespace-pre-wrap">
                    {highlightKeyTerms(activeOriginalText, keyTerms)}
                  </p>
                </div>

                <div className="bg-app-card border border-app-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Simplified
                    </h3>
                    <span className="text-xs font-medium text-primary border border-primary/20 bg-primary-tint px-2 py-0.5 rounded">
                      {level}
                    </span>
                  </div>

                  {level === 'Simple' && (
                    <div className="space-y-3 text-sm leading-relaxed text-ink-heading">
                      <p>{highlightKeyTerms(activeResult.intro, keyTerms)}</p>
                      <ul className="space-y-2 list-disc pl-4 text-ink-body">
                        {activeResult.steps.map((step, idx) => (
                          <li key={idx}>
                            {highlightKeyTerms(stripMarkdownBold(step.body), keyTerms)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {level === 'Detailed' && (
                    <div className="space-y-3 text-sm leading-relaxed text-ink-heading">
                      <p className="font-medium">
                        {highlightKeyTerms(activeResult.intro, keyTerms)}
                      </p>
                      <div className="space-y-2.5 pt-2 border-t border-app-border">
                        {activeResult.steps.map((step, idx) => (
                          <div key={idx}>
                            <div className="text-xs font-semibold text-ink-heading">
                              {step.title}
                            </div>
                            <p className="text-ink-body">
                              {highlightKeyTerms(stripMarkdownBold(step.body), keyTerms)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {level === 'Beginner' && (
                    <div className="space-y-3 text-sm leading-relaxed text-ink-heading">
                      <p>
                        <span className="font-medium">In everyday words: </span>
                        {highlightKeyTerms(activeResult.intro, keyTerms)}
                      </p>
                      <div className="space-y-2 pt-2 border-t border-app-border">
                        {activeResult.steps.map((step, idx) => (
                          <p key={idx} className="text-ink-body">
                            <span className="font-medium text-ink-heading">{step.title}: </span>
                            {highlightKeyTerms(stripMarkdownBold(step.body), keyTerms)}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Checklist */}
              <div className="bg-app-card border border-app-border rounded-xl p-5">
                <h3 className="text-sm font-semibold text-ink-heading mb-3">
                  What you need to do
                </h3>
                <ul className="space-y-2.5">
                  {checklistItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-ink-body">
                      <input
                        type="checkbox"
                        id={`todo-${idx}`}
                        checked={Boolean(checkedItems[idx])}
                        onChange={() => toggleCheck(idx)}
                        className="mt-1 h-4 w-4 rounded border-app-border text-primary focus:ring-primary cursor-pointer"
                      />
                      <label
                        htmlFor={`todo-${idx}`}
                        className={`cursor-pointer leading-relaxed ${
                          checkedItems[idx] ? 'line-through text-ink-muted' : ''
                        }`}
                      >
                        {highlightKeyTerms(item, keyTerms)}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </section>
      </div>
    </AppShell>
  );
};
