import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from './components/common/AppShell';
import { Button } from './components/common/Button';
import { Input } from './components/common/Input';
import { Chip } from './components/common/Chip';
import { Card } from './components/common/Card';
import { AppTab } from './types/simplification';
import { Scale, Stethoscope, Landmark, AlertCircle, ArrowRight } from 'lucide-react';

export const DesignSystemGallery: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('simplify');
  const [password, setPassword] = useState('');

  return (
    <AppShell>
      <div className="max-w-[780px] mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-yellow text-brand-ink mb-2">
              Design System
            </span>
            <h1 className="font-serif text-[34px] text-ink-heading">
              Simplifier UI Tokens
            </h1>
          </div>
          <Link to="/" className="text-sm font-semibold underline text-ink-heading">
            Open App
          </Link>
        </div>

        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Buttons
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button fullWidth size="lg">
              Primary Action
            </Button>
            <Button fullWidth size="md" variant="outline">
              Secondary Outline
            </Button>
            <Button fullWidth size="md" variant="primary" isLoading>
              Loading
            </Button>
            <Button fullWidth size="md" variant="primary" disabled>
              Disabled
            </Button>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Inputs
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Email address"
              placeholder="name@example.com"
              type="email"
            />
            <Input
              label="Password"
              placeholder="••••••••"
              type="password"
              showPasswordToggle
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Example Chips &amp; Tabs
          </h2>
          <div className="flex flex-wrap gap-2">
            <Chip icon={<Scale size={14} />}>Legal Notice</Chip>
            <Chip icon={<Stethoscope size={14} />}>Medical Lab</Chip>
            <Chip icon={<Landmark size={14} />} variant="active">
              Banking Terms
            </Chip>
          </div>

          <div className="inline-flex rounded-full border-[1.5px] border-app-border bg-app-card p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('simplify')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                activeTab === 'simplify'
                  ? 'bg-brand-yellow text-brand-ink'
                  : 'text-ink-muted'
              }`}
            >
              Simplify
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sessions')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                activeTab === 'sessions'
                  ? 'bg-brand-yellow text-brand-ink'
                  : 'text-ink-muted'
              }`}
            >
              Sessions
            </button>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Cards &amp; Error State
          </h2>
          <Card>
            <p className="text-sm text-ink-heading">
              Standard bordered card surface (`#FFFFFF` / `#1B1913`) with `14px` radius.
            </p>
          </Card>

          <Card variant="excess">
            <div className="flex items-center justify-between text-xs font-semibold text-status-error mb-1">
              <span>Excess Text (620 chars)</span>
              <span className="cursor-pointer underline">Copy</span>
            </div>
            <p className="text-xs text-status-error leading-relaxed font-mono">
              ...Furthermore, in instances of unverified sub-leasing, penalties apply...
            </p>
          </Card>

          <div className="border-[1.5px] border-app-border rounded-xl p-4 bg-app-card flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-brand-pale text-status-error flex items-center justify-center">
                <AlertCircle size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-ink-heading">Factual Check Failed</h3>
                <p className="text-xs text-ink-muted">Critical figures omitted. Retry safely.</p>
              </div>
            </div>
            <Link to="/" className="text-xs font-semibold text-ink-heading underline inline-flex items-center gap-1">
              <span>Back</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
};
