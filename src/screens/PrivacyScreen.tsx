import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/common/AppShell';
import { Button } from '../components/common/Button';
import { PRIVACY_CLAIMS } from '../lib/constants';
import { ArrowLeft, Clock, Cloud, Lock, Shield, ShieldCheck } from 'lucide-react';

export const PrivacyScreen: React.FC = () => {
  const navigate = useNavigate();

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'clock':
        return <Clock size={18} className="text-brand-ink" />;
      case 'lock':
        return <Lock size={18} className="text-brand-ink" />;
      case 'shield':
        return <ShieldCheck size={18} className="text-brand-ink" />;
      case 'cloud':
        return <Cloud size={18} className="text-brand-ink" />;
      default:
        return <Shield size={18} className="text-brand-ink" />;
    }
  };

  return (
    <AppShell>
      <div className="max-w-[780px] mx-auto space-y-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-heading hover:underline"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <div className="bg-app-card border-[1.5px] border-app-border rounded-xl p-6 sm:p-8 space-y-8">
          <div className="space-y-3">
            <div className="w-11 h-11 rounded-xl bg-brand-yellow text-brand-ink border border-brand-ink flex items-center justify-center">
              <Shield size={22} />
            </div>
            <h1 className="font-serif text-[32px] sm:text-[40px] text-ink-heading tracking-tight">
              Privacy &amp; Data Protection
            </h1>
            <p className="text-base text-ink-muted leading-relaxed">
              Simplifier is built to protect your documents with strict zero-retention defaults for AI processing and row-level security for your saved history.
            </p>
          </div>

          <div className="divide-y divide-app-border">
            {PRIVACY_CLAIMS.map((claim) => (
              <div key={claim.id} className="py-5 first:pt-0 last:pb-0 flex gap-4 items-start">
                <div className="w-10 h-10 rounded-lg bg-brand-yellow border border-brand-ink flex items-center justify-center flex-shrink-0 mt-0.5">
                  {getIcon(claim.icon)}
                </div>
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-ink-heading">
                    {claim.title}
                  </h2>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {claim.description}
                  </p>
                  <p className="text-xs text-ink-muted font-mono leading-relaxed">
                    {claim.enforcement}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 space-y-3">
            <Button fullWidth size="lg" onClick={() => navigate('/workspace')}>
              Go to Workspace
            </Button>
            <div className="flex items-center justify-center gap-1.5 text-xs text-ink-muted">
              <Lock size={12} />
              <span>Protected by Supabase RLS and server-side Edge Functions</span>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
