import React, { useState } from 'react';

type DemoLevel = 'Simple' | 'Standard' | 'Detailed';

const DEMO_SIMPLIFICATIONS: Record<DemoLevel, string> = {
  Simple:
    'Pay your quarterly upkeep fee within 14 days of the notice, before March 31, 2026.',
  Standard:
    'If you receive written notice, pay the quarterly maintenance fee within 14 calendar days so your lease stays in good standing before the March 31, 2026 cutoff.',
  Detailed:
    'The tenant must pay quarterly maintenance assessments within 14 calendar days after receiving formal written notice, prior to the cure-period expiration on March 31, 2026.',
};

const DEMO_LEVELS: DemoLevel[] = ['Simple', 'Standard', 'Detailed'];

export const DemoCard: React.FC = () => {
  const [level, setLevel] = useState<DemoLevel>('Simple');

  return (
    <div className="auth-demo-wrap py-2">
      {/* Tilted Cream Before Card */}
      <div className="auth-before-card p-5 max-w-[420px]">
        <div className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--auth-muted)] mb-2">
          BEFORE
        </div>
        <p className="text-[13px] leading-relaxed text-[var(--auth-ink)]">
          The Lessee shall remit quarterly maintenance assessments{' '}
          <mark className="bg-[var(--auth-yellow)] text-[var(--auth-ink)] px-1 py-0.5 rounded font-medium">
            within 14 calendar days
          </mark>{' '}
          of written notice prior to cure-period expiration on March 31, 2026.
        </p>
      </div>

      {/* Overlapping Black After Card */}
      <div className="auth-after-card p-5 max-w-[420px]">
        <div className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--auth-after-muted)] mb-2">
          AFTER · {level.toUpperCase()}
        </div>
        <p className="text-[14px] font-medium leading-relaxed text-[var(--auth-after-text)] mb-4">
          {DEMO_SIMPLIFICATIONS[level]}
        </p>

        <div role="group" aria-label="Demo simplification level" className="flex flex-wrap gap-2">
          {DEMO_LEVELS.map((option) => {
            const active = level === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setLevel(option)}
                aria-pressed={active}
                className={`auth-btn px-3.5 py-1.5 text-xs font-medium rounded-full cursor-pointer ${
                  active
                    ? 'bg-[var(--auth-yellow)] text-[var(--auth-ink)] font-semibold'
                    : 'border border-[var(--auth-after-border)] text-[var(--auth-after-text)] bg-transparent'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
