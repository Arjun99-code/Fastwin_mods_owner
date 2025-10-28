
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-gradient-to-b from-slate-900/50 to-slate-900/30 rounded-xl p-4 shadow-2xl shadow-black/50 border border-slate-800/50 ${className}`}>
      {children}
    </div>
  );
};
