
import React from 'react';

interface TooltipProps {
  children: React.ReactNode;
  content: string;
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({ children, content, className }) => {
  return (
    <div className={`relative flex flex-col items-center group w-full ${className}`}>
      {children}
      <div className="absolute bottom-full mb-2 w-max max-w-xs hidden group-hover:block z-10">
        <div className="bg-slate-800 text-white text-xs rounded py-1 px-2 shadow-lg">
          {content}
        </div>
        <div className="w-3 h-3 -mt-2 rotate-45 bg-slate-800 mx-auto"></div>
      </div>
    </div>
  );
};
