
import React, { useState } from 'react';
import { Button } from './Button';
import type { FeedbackEntry } from '../../types';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (feedback: Omit<FeedbackEntry, 'timestamp'>) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose, onSubmit }) => {
    const [type, setType] = useState<FeedbackEntry['type']>('Suggestion');
    const [message, setMessage] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim()) {
            onSubmit({ type, message });
            setMessage('');
            setType('Suggestion');
        }
    };

    return (
        <div 
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div 
                className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full p-6 relative shadow-2xl shadow-purple-500/20"
                onClick={(e) => e.stopPropagation()}
            >
                <button 
                    onClick={onClose} 
                    className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
                    aria-label="Close feedback form"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <h2 className="text-2xl font-bold text-white mb-2">Submit Feedback</h2>
                <p className="text-slate-400 mb-6">Have a suggestion or found a bug? Let us know!</p>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Feedback Type</label>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value as FeedbackEntry['type'])}
                                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                            >
                                <option>Suggestion</option>
                                <option>Bug Report</option>
                                <option>General</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="feedback-message" className="block text-sm font-medium text-slate-300 mb-2">Message</label>
                             <textarea
                                id="feedback-message"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                rows={5}
                                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                                placeholder={`Please provide as much detail as possible...`}
                                required
                            />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button
                            type="submit"
                            disabled={!message.trim()}
                            className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white disabled:opacity-50"
                        >
                            Submit Feedback
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
