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
          icon: <Clock size={32} className="text-amber-600" />,
          title: 'Request Timed Out',
          description:
            'Processing took longer than 30 seconds. Your passage was not lost. Tap Retry to try again.',
          containerBg: 'bg-amber-50',
        };
      case 'RATE_LIMITED':
        return {
          icon: <ZapOff size={32} className="text-amber-600" />,
          title: 'Hourly Limit Reached',
          description:
            'You have reached the maximum hourly simplification limit (20 requests/hr for guest sessions). Please sign in to increase your limit.',
          containerBg: 'bg-amber-50',
        };
      case 'UNSUPPORTED_LANGUAGE':
        return {
          icon: <Globe size={32} className="text-blue-600" />,
          title: 'Unsupported Language',
          description:
            'Simplifier currently supports English text only. Please provide a passage written primarily in English.',
          containerBg: 'bg-blue-50',
        };
      case 'MEANING_CHECK_FAILED':
        return {
          icon: <ShieldAlert size={32} className="text-red-600" />,
          title: 'Factual Accuracy Safeguard',
          description:
            'Our preservation verification detected that critical dates, numbers, or terms were omitted by the AI. To maintain reliability, this result was withheld. Please retry.',
          containerBg: 'bg-red-50',
        };
      case 'INVALID_INPUT':
        return {
          icon: <AlertCircle size={32} className="text-amber-600" />,
          title: 'Invalid Passage',
          description:
            errorMessage || 'Your text must be between 20 and 2,500 characters and cannot be whitespace only.',
          containerBg: 'bg-amber-50',
        };
      case 'NETWORK_ERROR':
        return {
          icon: <AlertCircle size={32} className="text-red-600" />,
          title: 'Connection Issue',
          description:
            'Could not establish a connection to the server. Please check your internet connection and retry.',
          containerBg: 'bg-red-50',
        };
      default:
        return {
          icon: <AlertCircle size={32} className="text-red-600" />,
          title: 'Simplification Error',
          description:
            errorMessage || 'An unexpected error occurred while communicating with the AI service.',
          containerBg: 'bg-red-50',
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
        className={`w-16 h-16 rounded-2xl ${details.containerBg} flex items-center justify-center`}
      >
        {details.icon}
      </div>

      <div className="space-y-2 max-w-xs">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          {details.title}
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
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
