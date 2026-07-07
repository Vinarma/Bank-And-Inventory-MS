import React, { useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

export default function Toast({ type = 'info', message, onClose, duration = 4000 }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const typeConfig = {
    success: {
      bgColor: 'rgba(16, 185, 129, 0.15)',
      borderColor: 'rgba(16, 185, 129, 0.4)',
      icon: <CheckCircle className="w-5 h-5 text-emerald-400" />,
      textColor: 'text-emerald-200'
    },
    error: {
      bgColor: 'rgba(239, 68, 68, 0.15)',
      borderColor: 'rgba(239, 68, 68, 0.4)',
      icon: <XCircle className="w-5 h-5 text-red-400" />,
      textColor: 'text-red-200'
    },
    warning: {
      bgColor: 'rgba(245, 158, 11, 0.15)',
      borderColor: 'rgba(245, 158, 11, 0.4)',
      icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
      textColor: 'text-amber-200'
    },
    info: {
      bgColor: 'rgba(59, 130, 246, 0.15)',
      borderColor: 'rgba(59, 130, 246, 0.4)',
      icon: <Info className="w-5 h-5 text-blue-400" />,
      textColor: 'text-blue-200'
    }
  };

  const config = typeConfig[type] || typeConfig.info;

  return (
    <div
      style={{
        background: config.bgColor,
        borderColor: config.borderColor,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)'
      }}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl min-w-[280px] max-w-sm transition-all duration-300 transform translate-y-0 opacity-100`}
      role="alert"
    >
      <div className="flex-shrink-0">{config.icon}</div>
      <div className={`flex-1 text-sm font-medium ${config.textColor}`}>{message}</div>
      <button
        onClick={onClose}
        className="flex-shrink-0 text-gray-400 hover:text-white transition-colors duration-150"
        aria-label="Close notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
