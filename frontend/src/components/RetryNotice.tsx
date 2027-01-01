import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface RetryNoticeProps {
  title?: string;
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
  className?: string;
}

export const RetryNotice: React.FC<RetryNoticeProps> = ({
  title = 'Unable to load data',
  message,
  onRetry,
  isRetrying = false,
  className = '',
}) => (
  <div className={`notice notice-stop ${className}`.trim()} role="alert">
    <div className="flex items-start gap-2.5">
      <AlertCircle size={17} className="mt-0.5 shrink-0 text-signal-stop" />
      <div>
        <p className="notice-title">{title}</p>
        <p className="notice-body">{message}</p>
      </div>
    </div>
    <button
      type="button"
      onClick={onRetry}
      disabled={isRetrying}
      className="btn btn-sm shrink-0"
    >
      <RefreshCw size={14} className={isRetrying ? 'animate-spin' : undefined} />
      {isRetrying ? 'Retrying…' : 'Retry'}
    </button>
  </div>
);

export default RetryNotice;
