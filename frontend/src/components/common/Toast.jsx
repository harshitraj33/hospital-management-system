import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const Toast = ({ message, type = 'success', onClose, duration = 4000 }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const bgStyles = {
    success: 'bg-emerald-500 text-white dark:bg-emerald-600',
    error: 'bg-rose-500 text-white dark:bg-rose-600',
    info: 'bg-sky-500 text-white dark:bg-sky-600'
  };

  const icons = {
    success: <CheckCircle2 className="w-5 h-5" />,
    error: <AlertCircle className="w-5 h-5" />,
    info: <Info className="w-5 h-5" />
  };

  return ReactDOM.createPortal(
    <div className="fixed bottom-5 right-5 z-[10001] flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl transition-all duration-300 animate-slide-up backdrop-blur-md">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg ${bgStyles[type]}`}>
        {icons[type]}
        <span className="text-sm font-medium">{message}</span>
        <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-lg transition">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>,
    document.body
  );
};
