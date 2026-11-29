import React, { useState } from 'react';
import { Button } from './components/common/Button';
import { Input } from './components/common/Input';
import { Card } from './components/common/Card';
import { Chip } from './components/common/Chip';
import { Header } from './components/common/Header';
import { BottomNav } from './components/common/BottomNav';
import { AppTab } from './types/simplification';
import { Sparkles, ArrowRight, Scale, Stethoscope, Landmark, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DesignSystemGallery: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('simplify');
  const [password, setPassword] = useState('');

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center py-6 px-4">
      <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 flex flex-col min-h-[850px] relative pb-20">
        <Header
          brand
          showBack
          rightAction={
            <Link
              to="/"
              className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-50 text-primary-600 border border-primary-100"
            >
              App
            </Link>
          }
        />

        <div className="p-5 flex-1 space-y-6 overflow-y-auto">
          <div>
            <div className="flex items-center gap-1.5 text-primary-600 font-semibold text-xs mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-600"></span>
              <span>Design System Foundations</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Simplifier Tokens & UI
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Pixel-accurate design tokens, typography, radii, and core primitives matching Figma frames.
            </p>
          </div>

          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Pill Buttons
            </h2>
            <div className="space-y-2">
              <Button fullWidth size="lg" leftIcon={<Sparkles size={18} />}>
                Simplify Text (Active)
              </Button>
              <Button fullWidth size="md" variant="primary" disabled>
                Simplify Text (Disabled)
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="md">
                  Edit manually
                </Button>
                <Button variant="secondary" size="md">
                  Clear draft
                </Button>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Rounded Inputs with Password Toggle
            </h2>
            <Input
              label="Work or Personal Email"
              placeholder="jane@example.com"
              type="email"
            />
            <Input
              label="Password"
              placeholder="Create a strong password"
              type="password"
              showPasswordToggle
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              helperText="Minimum 8 characters with numbers and symbols"
            />
          </section>

          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Cards & Example Chips
            </h2>
            <div className="flex flex-wrap gap-2">
              <Chip icon={<Scale size={14} className="text-primary-600" />}>
                Legal Notice
              </Chip>
              <Chip icon={<Stethoscope size={14} className="text-emerald-600" />}>
                Medical Lab
              </Chip>
              <Chip icon={<Landmark size={14} className="text-amber-600" />}>
                Banking Terms
              </Chip>
              <Chip variant="badge">
                Character Bound Adjustment
              </Chip>
            </div>

            <Card variant="default">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
                <span>Source Passage Card</span>
                <span className="text-primary-600 cursor-pointer">Paste</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Standard bordered card surface matching Figma input card.
              </p>
            </Card>

            <Card variant="excess">
              <div className="flex items-center justify-between text-xs font-semibold text-excess-text mb-1">
                <span>Excess Text (620 chars)</span>
                <span className="cursor-pointer underline">Copy</span>
              </div>
              <p className="text-xs text-excess-text/90 leading-relaxed font-mono">
                ...Furthermore, in instances of unverified sub-leasing, penalties apply...
              </p>
            </Card>
          </section>

          {/* Phase 6: Loading & Error States Preview */}
          <section className="space-y-3 pt-2 border-t border-slate-100">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Phase 6: Error Safeguard & Loading View
            </h2>
            <div className="border border-slate-200 rounded-2xl p-4 bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                  <ShieldAlert size={20} />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">Factual Accuracy Safeguard</h3>
                  <p className="text-[11px] text-slate-500">Omitted critical numbers/dates caught by regex audit</p>
                </div>
              </div>
            </div>
          </section>

          <section className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <Link to="/" className="text-xs font-semibold text-primary-600 flex items-center gap-1">
                Go to Workspace <ArrowRight size={14} />
              </Link>
            </div>
          </section>
        </div>

        <BottomNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          sessionCount={1}
        />
      </div>
    </div>
  );
};
