import React from 'react';
import { SimplifierErrorCode } from '../../types/simplification';
import { Button } from '../common/Button';
import { AlertCircle, RotateCcw, Edit3, Globe, ShieldAlert, Clock, ZapOff } from 'lucide-react';

export interface ErrorViewProps {
  errorCode: SimplifierErrorCode;
  errorMessage?: string | null;
  onRetry: () => void;
  onEdit: () => void;
}

export const ErrorView: React.FC<ErrorViewProps> = ({
  errorCode,
  errorMessage,
  onRetry,
  onEdit,
}) => {
  const getErrorDetails = () => {
    switch (errorCode) {
      case 'TIMEOUT':
        return {
          icon: <Clock size={28} className="text-brand-ink" />,
          title: 'Request Timed Out',
          description:
            'Processing took longer than 30 seconds. Your passage was not lost. Tap Retry to try again.',
          containerBg: 'bg-brand-pale',
        };
      case 'RATE_LIMITED':
        return {
          icon: <ZapOff size={28} className="text-brand-ink" />,
          title: 'Hourly Limit Reached',
          description:
            'You have reached the maximum hourly simplification limit. Please sign in or try again later.',
          containerBg: 'bg-brand-pale',
        };
      case 'UNSUPPORTED_LANGUAGE':
        return {
          icon: <Globe size={28} className="text-brand-ink" />,
          title: 'Unsupported Language',
          description:
            'Simplifier currently supports English text only. Please provide a passage written primarily in English.',
          containerBg: 'bg-brand-pale',
        };
      case 'MEANING_CHECK_FAILED':
        return {
          icon: <ShieldAlert size={28} className="text-status-error" />,
          title: 'Factual Accuracy Safeguard',
          description:
            'Our preservation verification detected that critical dates, numbers, or terms were omitted by the AI. Please retry.',
          containerBg: 'bg-app-bg',
        };
      case 'INVALID_INPUT':
        return {
          icon: <AlertCircle size={28} className="text-brand-ink" />,
          title: 'Invalid Passage',
          description:
            errorMessage || 'Your text must be between 20 and 2,500 characters and cannot be whitespace only.',
          containerBg: 'bg-brand-pale',
        };
      case 'NETWORK_ERROR':
        return {
          icon: <AlertCircle size={28} className="text-status-error" />,
          title: 'Connection Issue',
          description:
            'Could not establish a connection to the server. Please check your internet connection and retry.',
          containerBg: 'bg-app-bg',
        };
      default:
        return {
          icon: <AlertCircle size={28} className="text-status-error" />,
          title: 'Simplification Error',
          description:
            errorMessage || 'An unexpected error occurred while communicating with the AI service.',
          containerBg: 'bg-app-bg',
        };
    }
  };

  const details = getErrorDetails();

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center py-12 px-4 text-center space-y-6"
    >
      <div
        className={`w-14 h-14 rounded-xl border border-app-border ${details.containerBg} flex items-center justify-center`}
      >
        {details.icon}
      </div>

      <div className="space-y-2 max-w-xs">
        <h2 className="text-xl font-bold text-ink-heading tracking-tight">
          {details.title}
        </h2>
        <p className="text-sm text-ink-muted leading-relaxed">
          {details.description}
        </p>
      </div>

      <div className="w-full max-w-xs space-y-3 pt-2">
        <Button
          fullWidth
          size="lg"
          onClick={onRetry}
          leftIcon={<RotateCcw size={16} />}
        >
          Retry Simplification
        </Button>

        <Button
          fullWidth
          variant="outline"
          size="md"
          onClick={onEdit}
          leftIcon={<Edit3 size={16} />}
        >
          Edit Text
        </Button>
      </div>
    </div>
  );
};
