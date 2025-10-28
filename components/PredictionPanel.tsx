
import React, { useState, useEffect } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Tooltip } from './ui/Tooltip';
import type { PredictionResult, Weights, Draw, GeminiPrediction, Accuracy } from '../types';

interface PredictionPanelProps {
    prediction: PredictionResult | null;
    weights: Weights;
    setWeights: (weights: Weights) => void;
    onApplyWeights: () => void;
    history: Draw[];
    onAskGemini: () => void;
    isGeminiLoading: boolean;
    geminiError: string | null;
    latestAiPrediction: GeminiPrediction | null;
    accuracy: Accuracy;
    currentPeriodNumber: string;
    countdown: number;
}

const PredictionDisplay: React.FC<{ title: string; value: string; confidence?: number; isGemini?: boolean; flash: boolean }> = ({ title, value, confidence, isGemini = false, flash }) => (
    <div className={`flex-1 min-w-[120px] p-4 rounded-lg border ${isGemini ? 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-indigo-400/50' : `bg-gradient-to-br from-cyan-500/15 to-blue-500/15 border-cyan-400/30`} shadow-lg ${flash && !isGemini ? 'animate-flash' : ''}`}>
        <div className="text-sm text-slate-400">{title}</div>
        <div className="text-3xl font-black font-poppins text-white tracking-wider truncate" style={{ textShadow: '0 0 8px rgba(255,255,255,0.4)' }}>{value.toUpperCase()}</div>
        {confidence !== undefined && (
            <Tooltip content="Confidence is dynamically adjusted based on recent prediction accuracy." className="w-auto">
                <div className="text-xs text-slate-400">Adj. Confidence: {confidence}%</div>
            </Tooltip>
        )}
    </div>
);

const AccuracyDisplay: React.FC<{ accuracy: PredictionPanelProps['accuracy'] }> = ({ accuracy }) => (
    <div className="mt-6 border-t border-slate-700/50 pt-4">
        <h3 className="text-sm font-bold text-slate-300 mb-2">Prediction Accuracy (Last 100 Draws)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
                <span className="text-slate-400 font-semibold">Statistical:</span>
                <div className="flex justify-between items-center mt-1">
                    <span>Color</span>
                    <span className="font-bold text-cyan-400">{accuracy.statistical.total > 0 ? `${Math.round((accuracy.statistical.color / accuracy.statistical.total) * 100)}%` : '-'}</span>
                </div>
                 <div className="flex justify-between items-center mt-1">
                    <span>Number</span>
                    <span className="font-bold text-cyan-400">{accuracy.statistical.total > 0 ? `${Math.round((accuracy.statistical.number / accuracy.statistical.total) * 100)}%` : '-'}</span>
                </div>
            </div>
            <div>
                <span className="text-slate-400 font-semibold">AI (Gemini):</span>
                 <div className="flex justify-between items-center mt-1">
                    <span>Color</span>
                    <span className="font-bold text-indigo-400">{accuracy.ai.total > 0 ? `${Math.round((accuracy.ai.color / accuracy.ai.total) * 100)}%` : '-'}</span>
                </div>
                 <div className="flex justify-between items-center mt-1">
                    <span>Number</span>
                    <span className="font-bold text-indigo-400">{accuracy.ai.total > 0 ? `${Math.round((accuracy.ai.number / accuracy.ai.total) * 100)}%` : '-'}</span>
                </div>
            </div>
        </div>
    </div>
);


export const PredictionPanel: React.FC<PredictionPanelProps> = ({
    prediction,
    weights,
    setWeights,
    onApplyWeights,
    onAskGemini,
    isGeminiLoading,
    geminiError,
    latestAiPrediction,
    accuracy,
    currentPeriodNumber,
    countdown,
}) => {
    const [isFlashing, setIsFlashing] = useState(false);

    useEffect(() => {
        if (prediction) {
            setIsFlashing(true);
            const timer = setTimeout(() => setIsFlashing(false), 800);
            return () => clearTimeout(timer);
        }
    }, [prediction]);

    return (
        <Card>
            <div className="flex justify-between items-start flex-wrap gap-4 mb-4 border-b border-slate-800 pb-4">
                <div>
                    <h2 className="text-base font-bold text-white">Live Prediction</h2>
                    <p className="text-sm text-slate-400">Blended statistical & AI insights</p>
                </div>
                <div className="flex gap-4 sm:gap-6">
                    <div className="text-right">
                        <div className="text-xs text-slate-400 uppercase tracking-wider">Period</div>
                        <div className="font-bold text-lg text-white">{currentPeriodNumber}</div>
                    </div>
                    <div className="text-right">
                        <div className="text-xs text-slate-400 uppercase tracking-wider">Updating In</div>
                        <div className="font-bold text-lg text-white tabular-nums">{countdown}s</div>
                    </div>
                </div>
            </div>
            
            <div className="flex flex-wrap gap-3">
                <PredictionDisplay title="Color (blend)" value={prediction?.color ?? '-'} confidence={prediction?.colorConf} flash={isFlashing} />
                <PredictionDisplay title="Number" value={prediction?.number ?? '-'} confidence={prediction?.numConf} flash={isFlashing} />
                <PredictionDisplay title="Big/Small" value={prediction?.bs ?? '-'} confidence={prediction ? 100 : 0} flash={isFlashing} />
            </div>

            {isGeminiLoading && <div className="mt-4 text-center text-indigo-300 animate-pulse">Asking Gemini for insights...</div>}
            {geminiError && <div className="mt-4 p-3 bg-red-900/50 border border-red-700 rounded-lg text-red-200 text-sm">{geminiError}</div>}
            {latestAiPrediction && !isGeminiLoading && (
                <div className="mt-4 p-4 bg-slate-800/50 rounded-lg border border-indigo-500/50">
                     <h3 className="text-md font-bold text-indigo-300">Gemini AI Prediction</h3>
                     <div className="mt-2 flex flex-wrap gap-3">
                        <PredictionDisplay title="Color (AI)" value={latestAiPrediction.predictedColor} isGemini flash={false}/>
                        <PredictionDisplay title="Number (AI)" value={latestAiPrediction.predictedNumber} isGemini flash={false}/>
                        <PredictionDisplay title="Big/Small (AI)" value={latestAiPrediction.predictedSize} isGemini flash={false}/>
                    </div>
                    <p className="text-sm text-slate-300 mt-3"><strong className="text-indigo-300">Reasoning:</strong> {latestAiPrediction.reasoning}</p>
                </div>
            )}
            
            <AccuracyDisplay accuracy={accuracy} />


            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Strategy Weights (Frequency / Recency / Pattern)</label>
                    <div className="flex gap-3">
                        <Tooltip content="Influence of how often a number/color appeared in the history window.">
                            <Input type="number" step="0.1" value={weights.freq} onChange={(e) => setWeights({ ...weights, freq: parseFloat(e.target.value) || 0 })} />
                        </Tooltip>
                        <Tooltip content="Gives more influence to the most recent draws.">
                             <Input type="number" step="0.1" value={weights.rec} onChange={(e) => setWeights({ ...weights, rec: parseFloat(e.target.value) || 0 })} />
                        </Tooltip>
                        <Tooltip content="Tries to identify and predict simple repeating patterns.">
                            <Input type="number" step="0.1" value={weights.pattern} onChange={(e) => setWeights({ ...weights, pattern: parseFloat(e.target.value) || 0 })} />
                        </Tooltip>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button onClick={onApplyWeights} variant="ghost" className="w-full">Apply Weights</Button>
                    <Button onClick={onAskGemini} disabled={isGeminiLoading} className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-lg hover:opacity-90 disabled:opacity-50">
                        {isGeminiLoading ? 'Analyzing...' : 'Ask Gemini'}
                    </Button>
                </div>
            </div>
        </Card>
    );
};
