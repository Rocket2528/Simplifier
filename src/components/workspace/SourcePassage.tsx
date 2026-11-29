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

  // Clipboard Paste with graceful fallback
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
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 transition-all focus-within:border-primary-600 focus-within:ring-2 focus-within:ring-primary-100">
        {/* Card Header */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-700">Source Passage</span>
          <button
            type="button"
            onClick={handlePaste}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700 active:text-primary-800 transition-colors py-0.5 px-1.5 rounded hover:bg-primary-50 focus-visible:outline-primary-600"
            aria-label="Paste from clipboard"
          >
            <Clipboard size={14} />
            <span>Paste</span>
          </button>
        </div>

        {/* Textarea */}
        <textarea
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste text here to simplify..."
          rows={7}
          className="w-full p-0 resize-none border-0 text-sm text-slate-800 placeholder:text-slate-400 focus:ring-0 focus:outline-none leading-relaxed"
          disabled={disabled}
          aria-label="Source passage text to simplify"
        />

        {/* Divider */}
        <div className="border-t border-slate-100 my-3" />

        {/* Card Footer */}
        <div className="flex items-center justify-between">
          <div className="text-xs font-medium">
            <span className={isOverLimit ? 'text-red-600 font-bold' : 'text-slate-400'}>
              {charCount.toLocaleString()} / {MAX_CHAR_LIMIT.toLocaleString()}
            </span>
          </div>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isEmptyOrWhitespace || disabled}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
              isEmptyOrWhitespace || disabled
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm active:scale-95 cursor-pointer'
            }`}
            aria-label="Simplify text"
          >
            <span>Simplify</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Inline Validation Hints */}
      {pasteError && (
        <p className="mt-2 text-xs text-amber-600 flex items-center gap-1">
          <AlertCircle size={13} />
          <span>{pasteError}</span>
        </p>
      )}

      {isTooShort && (
        <p className="mt-2 text-xs text-amber-600 flex items-center gap-1">
          <AlertCircle size={13} />
          <span>Needs more context (minimum {MIN_CHAR_LIMIT} characters).</span>
        </p>
      )}
    </div>
  );
};
