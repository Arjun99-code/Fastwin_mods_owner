
import React, { useEffect } from 'react';

interface ToastProps {
  message: string;
  type: 'error' | 'success' | 'info';
  onClose: () => void;
}

const typeClasses = {
  error: 'bg-red-500/90 border-red-700 backdrop-blur-sm',
  success: 'bg-green-500/90 border-green-700 backdrop-blur-sm',
  info: 'bg-blue-500/90 border-blue-700 backdrop-blur-sm',
};

const ErrorIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const SuccessIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);


export const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000); // Auto-close after 5 seconds

    return () => {
      clearTimeout(timer);
    };
  }, [onClose]);

  return (
    <div className={`fixed top-5 right-5 z-[100] flex items-center p-4 max-w-sm w-full text-white rounded-lg shadow-lg ${typeClasses[type]} border`}>
      <div className="mr-3">
        {type === 'error' && <ErrorIcon />}
        {type === 'success' && <SuccessIcon />}
      </div>
      <div className="flex-1 text-sm font-medium">{message}</div>
      <button onClick={onClose} className="ml-4 -mr-1 p-1 rounded-md hover:bg-white/20 focus:outline-none">
         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};
