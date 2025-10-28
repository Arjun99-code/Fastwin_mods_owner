
import React from 'react';
import { Button } from './Button';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HelpSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div>
        <h3 className="text-lg font-bold text-teal-300">{title}</h3>
        <div className="mt-2 text-sm text-slate-300 space-y-2">
            {children}
        </div>
    </div>
);

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div 
                className="bg-slate-900 border border-slate-700 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl shadow-teal-500/20"
                onClick={(e) => e.stopPropagation()}
            >
                <button 
                    onClick={onClose} 
                    className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
                    aria-label="Close help"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <h2 className="text-2xl font-bold text-white mb-4">Welcome to the Wingo Predictor!</h2>
                <p className="text-slate-400 mb-6">This guide explains the key features of the dashboard.</p>

                <div className="space-y-6">
                    <HelpSection title="1. Prediction Panel">
                        <p>This is your main hub for predictions. It combines multiple statistical methods to give you a blended forecast.</p>
                        <ul className="list-disc list-inside space-y-1 pl-2">
                            <li><strong>Statistical Predictions:</strong> Shows the most likely Color, Number, and Big/Small outcome based on historical data.</li>
                            <li><strong>Strategy Weights:</strong> Adjust the sliders to change the influence of different strategies (Frequency, Recency, Pattern) on the prediction. Click "Apply Weights" to see the change.</li>
                            <li><strong>Ask Gemini:</strong> For a deeper analysis, click "Ask Gemini". Our AI will review the data and provide its own prediction with detailed reasoning.</li>
                        </ul>
                    </HelpSection>

                    <HelpSection title="2. Data & Charts">
                        <p>Understand the data that powers the predictions.</p>
                        <ul className="list-disc list-inside space-y-1 pl-2">
                            <li><strong>Recent Draws:</strong> A live table of the latest results. You can change the "Window" size to adjust how much recent data the statistical models use.</li>
                            <li><strong>Live Charts:</strong> Visualizations of color and number frequencies from recent draws, helping you spot trends at a glance.</li>
                            <li><strong>Data Management:</strong> Use the "Paste JSON" or "Import/Export" buttons to manage your history data, perfect for offline use.</li>
                        </ul>
                    </HelpSection>

                    <HelpSection title="3. Advanced Tools">
                        <p>For power users who want more control.</p>
                        <ul className="list-disc list-inside space-y-1 pl-2">
                            <li><strong>Custom Rules:</strong> Write your own prediction logic in JSON format. For example, you can create a rule to always predict "Red" after three consecutive "Green" draws.</li>
                            <li><strong>Encrypted Storage:</strong> Save your entire session (history and all) locally in your browser, protected by a passphrase. Your data is encrypted and never leaves your device.</li>
                            <li><strong>API URLs:</strong> Change the data source if the default API is unavailable.</li>
                        </ul>
                    </HelpSection>
                </div>
                
                <div className="mt-8 text-center">
                    <Button onClick={onClose} variant="primary" className="px-8 py-2">
                        Got It!
                    </Button>
                </div>
            </div>
        </div>
    );
};
