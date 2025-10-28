
import React from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { CountdownCircle } from './ui/CountdownCircle';

interface HeaderProps {
    countdown: number;
    fetchNow: () => void;
    isAuto: boolean;
    toggleAuto: () => void;
    onExport: () => void;
    onImport: () => void;
    onShowHelp: () => void;
    onOpenFeedback: () => void;
    currentPeriodNumber: string;
}

const TelegramIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M9.78 18.65l.28-4.23l7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3L3.64 12c-.88-.25-.89-1.02.2-1.3l15.97-6.16c.73-.28 1.45.16 1.18 1.3l-2.43 11.53c-.22.99-1.14 1.22-1.78.73l-4.52-3.71-2.12 2.05c-.24.24-.45.46-.8.46l.32-4.42z" />
    </svg>
);


export const Header: React.FC<HeaderProps> = ({ countdown, fetchNow, isAuto, toggleAuto, onExport, onImport, onShowHelp, onOpenFeedback, currentPeriodNumber }) => {
    return (
        <Card className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <h1 className="text-xl font-extrabold text-white">
                    Advanced Wingo Predictor
                    <span className="text-sm font-semibold text-slate-400 ml-2">— Pro</span>
                </h1>
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-center">
                 <div className="text-sm text-slate-400 mr-2 flex items-center gap-2">
                    <span className="hidden sm:inline">Period</span> <span className="font-bold text-white">#{currentPeriodNumber}</span> in: <CountdownCircle countdown={countdown} total={60} />
                </div>
                <Button onClick={fetchNow} variant="primary">Fetch Now</Button>
                <Button onClick={toggleAuto} variant="ghost" className={isAuto ? 'text-teal-400 border-teal-500/50' : ''}>
                    Auto: {isAuto ? 'ON' : 'OFF'}
                </Button>
                <Button onClick={onExport} variant="ghost">Export History</Button>
                <Button onClick={onImport} variant="ghost">Import JSON</Button>
                 <Button onClick={onShowHelp} variant="ghost">Help</Button>
                 <Button onClick={onOpenFeedback} variant="ghost">Feedback</Button>
                <a
                    href="https://t.me/FASTWIN_MOD_OFFICIAL"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-lg font-semibold text-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 bg-transparent border border-slate-700/80 text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 inline-flex items-center gap-2"
                >
                    <TelegramIcon />
                    Join Telegram
                </a>
            </div>
        </Card>
    );
};
