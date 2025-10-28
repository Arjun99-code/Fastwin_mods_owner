
import React from 'react';

interface CountdownCircleProps {
  countdown: number;
  total: number;
}

const formatCountdown = (sec: number) => {
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
};


export const CountdownCircle: React.FC<CountdownCircleProps> = ({ countdown, total }) => {
    const radius = 18;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (countdown / total) * circumference;

    const strokeColor = countdown > 20 ? 'stroke-teal-400' : countdown > 10 ? 'stroke-yellow-400' : 'stroke-red-500';

    return (
        <div className="relative flex items-center justify-center w-10 h-10">
            <svg className="absolute w-10 h-10 transform -rotate-90" viewBox="0 0 40 40">
                <circle
                    className="stroke-current text-slate-700"
                    strokeWidth="3"
                    fill="transparent"
                    r={radius}
                    cx="20"
                    cy="20"
                />
                <circle
                    className={`stroke-current ${strokeColor} transition-all duration-1000 linear`}
                    strokeWidth="3"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    fill="transparent"
                    r={radius}
                    cx="20"
                    cy="20"
                />
            </svg>
            <span className="relative text-sm font-bold text-white tabular-nums">{formatCountdown(countdown)}</span>
        </div>
    );
};
