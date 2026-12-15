import React, { useState } from 'react';
import { Clipboard, ArrowRight, AlertCircle } from 'lucide-react';
import { MAX_CHAR_LIMIT, MIN_CHAR_LIMIT } from '../../lib/constants';

export interface SourcePassageProps {
  text: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}

export const SourcePassage: React.FC<SourcePassageProps> = ({
  text,
  onChange,
  onSubmit,
  disabled = false,
}) => {
  const [pasteError, setPasteError] = useState<string | null>(null);

  const charCount = text.length;
  const isOverLimit = charCount > MAX_CHAR_LIMIT;
  const isTooShort = charCount > 0 && charCount < MIN_CHAR_LIMIT;
  const isEmptyOrWhitespace = !text.trim();

  const handlePaste = async () => {
    setPasteError(null);
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const clipText = await navigator.clipboard.readText();
        if (clipText) {
          onChange(clipText);
          return;
        }
      }
      throw new Error('Clipboard empty or unsupported');
    } catch {
      setPasteError('Clipboard permission denied. Please paste manually into the box.');
      setTimeout(() => setPasteError(null), 4000);
    }
  };

  return (
    <div className="w-full">
      <div className="bg-app-card rounded-xl border-[1.5px] border-app-border p-4 transition-colors duration-150 focus-within:border-brand-focus">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-ink-heading">Source Passage</span>
          <button
            type="button"
            onClick={handlePaste}
            className="inline-flex items-center gap-1 text-xs font-semibold text-ink-heading hover:bg-brand-yellow py-1 px-2 rounded-lg transition-colors duration-150"
            aria-label="Paste from clipboard"
          >
            <Clipboard size={14} />
            <span>Paste</span>
          </button>
        </div>

        <textarea
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste text here to simplify..."
          rows={7}
          className="w-full p-0 resize-none border-0 text-sm text-ink-heading bg-app-card placeholder:text-ink-muted focus:ring-0 focus:outline-none leading-relaxed"
          disabled={disabled}
          aria-label="Source passage text to simplify"
        />

        <div className="border-t border-app-border my-3" />

        <div className="flex items-center justify-between">
          <div className="text-xs font-medium">
            <span className={isOverLimit ? 'text-status-error font-bold' : 'text-ink-muted'}>
              {charCount.toLocaleString()} / {MAX_CHAR_LIMIT.toLocaleString()}
            </span>
          </div>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isEmptyOrWhitespace || disabled}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-150 ${
              isEmptyOrWhitespace || disabled
                ? 'bg-app-bg border border-app-border text-ink-muted cursor-not-allowed'
                : 'bg-action-bg text-action-text hover:-translate-y-px cursor-pointer'
            }`}
            aria-label="Simplify text"
          >
            <span>Simplify</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {pasteError && (
        <p className="mt-2 text-xs text-status-warning flex items-center gap-1">
          <AlertCircle size={13} />
          <span>{pasteError}</span>
        </p>
      )}

      {isTooShort && (
        <p className="mt-2 text-xs text-status-warning flex items-center gap-1">
          <AlertCircle size={13} />
          <span>Needs more context (minimum {MIN_CHAR_LIMIT} characters).</span>
        </p>
      )}
    </div>
  );
};
