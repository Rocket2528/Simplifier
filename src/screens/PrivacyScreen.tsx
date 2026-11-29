import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/common/Header';
import { Button } from '../components/common/Button';
import { PRIVACY_CLAIMS } from '../lib/constants';
import { Shield, Clock, Lock, ShieldCheck, Cloud } from 'lucide-react';

export const PrivacyScreen: React.FC = () => {
  const navigate = useNavigate();

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'clock':
        return <Clock size={20} className="text-primary-600" />;
      case 'lock':
        return <Lock size={20} className="text-primary-600" />;
      case 'shield':
        return <ShieldCheck size={20} className="text-primary-600" />;
      case 'cloud':
        return <Cloud size={20} className="text-primary-600" />;
      default:
        return <Shield size={20} className="text-primary-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center py-6 px-4">
      <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 flex flex-col min-h-[850px] relative">
        <Header
          showBack
          onBack={() => navigate('/')}
          rightAction={
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 text-primary-600 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-600"></span>
              <span>Protected</span>
            </div>
          }
        />

        <div className="p-6 flex-1 flex flex-col justify-between">
          <div>
            {/* Top Shield Hero Icon */}
            <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mb-6">
              <Shield size={24} />
            </div>

            <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-3">
              Your privacy & data
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-8">
              AI Information Simplifier is built from the ground up to protect your original documents with strict privacy defaults.
            </p>

            {/* Privacy Claim Rows */}
            <div className="space-y-6">
              {PRIVACY_CLAIMS.map((claim) => (
                <div key={claim.id} className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-full bg-primary-50/80 flex items-center justify-center flex-shrink-0 mt-0.5">
                    {getIcon(claim.icon)}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-sm font-bold text-slate-900 mb-1">
                      {claim.title}
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed mb-1.5">
                      {claim.description}
                    </p>
                    {/* PRD Requirement: Technical enforcement annotation */}
                    <p className="text-[11px] text-slate-400 font-mono leading-tight">
                      {claim.enforcement}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-8 space-y-4">
            <Button
              fullWidth
              size="lg"
              onClick={() => navigate('/')}
            >
              Back to Workspace
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <Lock size={12} />
              <span>Strict confidentiality & zero persistence</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
