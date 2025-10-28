
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { PredictionPanel } from './components/PredictionPanel';
import { RecentDrawsPanel } from './components/RecentDrawsPanel';
import { ChartsPanel } from './components/ChartsPanel';
import { AdvancedToolsPanel } from './components/AdvancedToolsPanel';
import type { Draw, StoredPrediction, Weights, Rule, PredictionResult, GeminiPrediction, Accuracy, FeedbackEntry } from './types';
import { blendPredictions, deriveColorFromNumber, getRecent, incrementIssue } from './services/predictionService';
import { loadFromLocalEncrypted, saveToLocalEncrypted } from './services/cryptoService';
import { getGeminiPrediction } from './services/geminiService';
import { FloatingTelegramButton } from './components/ui/FloatingTelegramButton';
import { HelpModal } from './components/ui/HelpModal';
import { Toast } from './components/ui/Toast';
import { FeedbackModal } from './components/ui/FeedbackModal';

const API_URLS = {
    primary: 'https://draw.ar-lottery01.com/WinGo/WinGo_1M/GetHistoryIssuePage.json',
    backup: ''
};

const App: React.FC = () => {
    const [history, setHistory] = useState<Draw[]>([]);
    const [isAuto, setIsAuto] = useState(true);
    const [countdown, setCountdown] = useState(60);
    const [predictions, setPredictions] = useState<StoredPrediction[]>([]);
    const [rules, setRules] = useState<Rule[]>([]);
    const [weights, setWeights] = useState<Weights>({ freq: 0.4, rec: 0.4, pattern: 0.2 });
    const [windowSize, setWindowSize] = useState(4);
    const [status, setStatus] = useState('Initializing...');

    const [currentPrediction, setCurrentPrediction] = useState<PredictionResult | null>(null);
    const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
    const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' | 'info' } | null>(null);

    const [isGeminiLoading, setIsGeminiLoading] = useState(false);
    const [geminiError, setGeminiError] = useState<string | null>(null);
    const [accuracy, setAccuracy] = useState<Accuracy>({
        statistical: { color: 0, number: 0, total: 0 },
        ai: { color: 0, number: 0, total: 0 },
    });


    // FIX: Replaced NodeJS.Timeout with a browser-compatible type for setInterval's return value.
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const saveToLocalRaw = useCallback(() => {
        try {
            localStorage.setItem('wingo_history_raw', JSON.stringify({ time: Date.now() / 1000, data: history }));
        } catch (e) {
            console.error("Failed to save to local storage", e);
        }
    }, [history]);

    const handleIncomingJson = useCallback((json: any) => {
        let list = null;
        if (json && Array.isArray(json)) list = json;
        else if (json && json.data && Array.isArray(json.data.list)) list = json.data.list;
        else if (json && json.result && Array.isArray(json.result)) list = json.result;

        if (!list) {
            throw new Error('Received an unexpected or invalid JSON format from the API.');
        }

        const norm: Draw[] = list.map((it: any) => ({
            issueNumber: String(it.issueNumber || it.issue || it.issueNo || it.issue_id || it.issueNoStr || ''),
            number: String(it.number !== undefined ? it.number : (it.result || it.value || '')),
            color: String(it.color || deriveColorFromNumber(it.number || it.value) || ''),
            time: String(it.time || it.ctime || it.createdAt || '')
        }));

        setHistory(prevHistory => {
            const newHistory = [...norm];
            const existingIssues = new Set(prevHistory.map(h => h.issueNumber));
            const filteredNew = newHistory.filter(h => !existingIssues.has(h.issueNumber));
            const combined = [...filteredNew, ...prevHistory].sort((a, b) => b.issueNumber.localeCompare(a.issueNumber));
            return combined.slice(0, 500);
        });

        setStatus(`Fetched ${norm.length} items`);
    }, []);

    const fetchHistory = useCallback(async () => {
        setStatus('Fetching...');
        document.title = 'Wingo — Fetching...';

        const tryFetch = async (url: string, type: 'Primary' | 'Backup') => {
            let res;
            try {
                res = await fetch(url, { cache: 'no-store' });
            } catch (networkError) {
                 throw new Error(`Network Error: Failed to connect to ${type} API.`);
            }
    
            if (!res.ok) {
                throw new Error(`${type} API responded with status: ${res.status} ${res.statusText}`);
            }
            
            try {
                const json = await res.json();
                handleIncomingJson(json);
            } catch (jsonError) {
                 throw new Error(`${type} API Error: Failed to parse the response.`);
            }
        };

        try {
            if (API_URLS.primary) {
                await tryFetch(API_URLS.primary, 'Primary');
                return; // Success
            }
            if (API_URLS.backup) {
                setStatus('Fetching backup...');
                await tryFetch(API_URLS.backup, 'Backup');
                return; // Success
            }
            throw new Error("No API URL has been configured.");
    
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            console.error(e);
            setStatus('Fetch failed');
            setToast({ message: errorMessage, type: 'error' });
        } finally {
            setCountdown(60);
        }
    }, [handleIncomingJson]);
    
    const handleAskGemini = useCallback(async () => {
        if (!currentPrediction || history.length === 0) {
            setGeminiError("Statistical prediction must be generated first.");
            return;
        }
        setIsGeminiLoading(true);
        setGeminiError(null);
        try {
            const recentHistory = getRecent(history, 10);
            const result = await getGeminiPrediction(recentHistory, currentPrediction, weights);
            
            const nextIssueNumber = incrementIssue(history[0].issueNumber);
            
            setPredictions(prev => {
                const newPredictions = [...prev];
                const predIndex = newPredictions.findIndex(p => p.issueNumber === nextIssueNumber);

                if (predIndex !== -1) {
                    newPredictions[predIndex] = { ...newPredictions[predIndex], aiResult: result };
                } else {
                    // This case is less likely if computeAndPredict runs first, but is a good fallback.
                    const newPred: StoredPrediction = {
                         time: Date.now() / 1000,
                         issueNumber: nextIssueNumber,
                         result: currentPrediction,
                         aiResult: result,
                         window: windowSize,
                         source: {} as any, // Source can be populated if needed
                    };
                    newPredictions.unshift(newPred);
                }
                return newPredictions;
            });

        } catch (error) {
            console.error(error);
            setGeminiError(error instanceof Error ? error.message : "An unknown error occurred.");
        } finally {
            setIsGeminiLoading(false);
        }
    }, [currentPrediction, history, weights, windowSize]);


    const computeAndPredict = useCallback(() => {
        if (history.length === 0) {
            setCurrentPrediction(null);
            return;
        };

        const result = blendPredictions(getRecent(history, windowSize), weights, rules, accuracy);
        setCurrentPrediction(result);
        
        if (result && history.length > 0) {
            const nextIssueNumber = incrementIssue(history[0].issueNumber);
            setPredictions(prev => {
                // Avoid adding duplicate predictions for the same upcoming issue
                if (prev[0]?.issueNumber === nextIssueNumber) {
                    // But update the existing one with the latest calculation
                    const updatedPredictions = [...prev];
                    updatedPredictions[0].result = result;
                    return updatedPredictions;
                }
                const newPred: StoredPrediction = { 
                    time: Date.now() / 1000,
                    issueNumber: nextIssueNumber,
                    result,
                    window: windowSize,
                    source: {} as any, // Simplified for now
                };
                const updated = [newPred, ...prev];
                return updated.slice(0, 1000);
            });
        }
    }, [history, windowSize, weights, rules, accuracy]);
    
    // Auto-fetch timer
    useEffect(() => {
        if (isAuto) {
            timerRef.current = setInterval(() => {
                setCountdown(c => {
                    if (c <= 1) {
                        fetchHistory();
                        return 60;
                    }
                    return c - 1;
                });
            }, 1000);
        } else if (timerRef.current) {
            clearInterval(timerRef.current);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isAuto, fetchHistory]);

    // Initial load
    useEffect(() => {
        try {
            const hasVisited = localStorage.getItem('wingo_has_visited');
            if (!hasVisited) {
                setIsHelpModalOpen(true);
                localStorage.setItem('wingo_has_visited', 'true');
            }

            const raw = localStorage.getItem('wingo_history_raw');
            if (raw) {
                const j = JSON.parse(raw);
                if (j && Array.isArray(j.data)) {
                    setHistory(j.data.slice(0, 500));
                }
            }
             const rawPreds = localStorage.getItem('wingo_predictions_raw');
            if (rawPreds) {
                const p = JSON.parse(rawPreds);
                if (p && Array.isArray(p.data)) {
                    setPredictions(p.data);
                }
            }

        } catch (e) {
            console.error("Failed to load from local storage", e);
        }
        fetchHistory();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    
    // Re-compute on data change
    useEffect(() => {
        computeAndPredict();
        saveToLocalRaw();
        try {
            localStorage.setItem('wingo_predictions_raw', JSON.stringify({ data: predictions }));
        } catch (e) {
            console.error("Failed to save predictions", e);
        }
    }, [history, weights, rules, windowSize, computeAndPredict, saveToLocalRaw, predictions]);

    // Accuracy Calculation
    useEffect(() => {
        if (history.length === 0 || predictions.length === 0) return;

        const historyMap = new Map(history.map(draw => [draw.issueNumber, draw]));
        const stats: Accuracy = {
            statistical: { color: 0, number: 0, total: 0 },
            ai: { color: 0, number: 0, total: 0 },
        };

        for (const pred of predictions.slice(0, 100)) {
            const actualDrawRaw = historyMap.get(pred.issueNumber);
            if (actualDrawRaw) {
                // FIX: Cast the retrieved draw object to the 'Draw' type to resolve type errors.
                const actualDraw = actualDrawRaw as Draw;
                // Statistical accuracy
                stats.statistical.total++;
                if (pred.result.color.toLowerCase() === actualDraw.color.toLowerCase().split(' ')[0]) {
                    stats.statistical.color++;
                }
                if (pred.result.number === actualDraw.number) {
                    stats.statistical.number++;
                }
                
                // AI accuracy
                if (pred.aiResult) {
                    stats.ai.total++;
                     if (pred.aiResult.predictedColor.toLowerCase() === actualDraw.color.toLowerCase().split(' ')[0]) {
                        stats.ai.color++;
                    }
                    if (pred.aiResult.predictedNumber === actualDraw.number) {
                        stats.ai.number++;
                    }
                }
            }
        }
        setAccuracy(stats);
    }, [history, predictions]);


    const handleExport = () => {
        const text = JSON.stringify({ time: Date.now() / 1000, history, predictions }, null, 2);
        const blob = new Blob([text], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'wingo_history_export.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    };

    const handleImport = () => {
        const txt = prompt('Paste JSON to import (history and/or predictions array expected)');
        if (!txt) return;
        try {
            const j = JSON.parse(txt);
            let importedHistory = false;
            let importedPredictions = false;

            if (j.history && Array.isArray(j.history)) {
                setHistory(j.history.slice(0, 500));
                importedHistory = true;
            } else if (Array.isArray(j)) {
                 setHistory(j.slice(0, 500));
                 importedHistory = true;
            }

            if(j.predictions && Array.isArray(j.predictions)) {
                setPredictions(j.predictions.slice(0, 1000));
                importedPredictions = true;
            }
            
            alert(`Imported: ${importedHistory ? `${history.length} history entries` : ''} ${importedPredictions ? `${predictions.length} prediction entries` : ''}`);

        } catch (e) {
            alert('Invalid JSON');
        }
    };

    const handlePasteJson = () => {
        const txt = prompt('Paste full API JSON response here');
        if (!txt) return;
        try {
            const j = JSON.parse(txt);
            handleIncomingJson(j);
            alert('Loaded pasted JSON');
        } catch (e) {
            alert('Invalid JSON');
        }
    };

    const handleFeedbackSubmit = (feedback: Omit<FeedbackEntry, 'timestamp'>) => {
        try {
            const existingFeedbackRaw = localStorage.getItem('wingo_feedback');
            const existingFeedback = existingFeedbackRaw ? JSON.parse(existingFeedbackRaw) : [];
            const newFeedback: FeedbackEntry = { ...feedback, timestamp: Date.now() };
            existingFeedback.push(newFeedback);
            localStorage.setItem('wingo_feedback', JSON.stringify(existingFeedback));
            setToast({ message: 'Thank you for your feedback!', type: 'success' });
            setIsFeedbackModalOpen(false);
        } catch (e) {
            console.error('Failed to save feedback', e);
            setToast({ message: 'Could not save your feedback.', type: 'error' });
        }
    };
    
    const currentPeriodNumber = history.length > 0 ? incrementIssue(history[0].issueNumber) : '-';

    return (
        <div className="max-w-6xl mx-auto p-2 sm:p-4">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            <HelpModal isOpen={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} />
            <FeedbackModal
                isOpen={isFeedbackModalOpen}
                onClose={() => setIsFeedbackModalOpen(false)}
                onSubmit={handleFeedbackSubmit}
            />
            <button
                onClick={() => fetchHistory()}
                className="fixed top-4 right-4 z-50 px-4 py-2 bg-gradient-to-r from-[#ff4d4f] to-[#ff7b7d] text-white font-bold rounded-full shadow-lg shadow-red-500/50 hover:scale-105 transition-transform"
                aria-label="Refresh Data"
            >
                ↻ Refresh
            </button>
            
            <FloatingTelegramButton />

            <Header
                countdown={countdown}
                fetchNow={fetchHistory}
                isAuto={isAuto}
                toggleAuto={() => setIsAuto(!isAuto)}
                onExport={handleExport}
                onImport={handleImport}
                onShowHelp={() => setIsHelpModalOpen(true)}
                onOpenFeedback={() => setIsFeedbackModalOpen(true)}
                currentPeriodNumber={currentPeriodNumber}
            />

            <main className="mt-3">
                <PredictionPanel
                    prediction={currentPrediction}
                    weights={weights}
                    setWeights={setWeights}
                    onApplyWeights={computeAndPredict}
                    history={history}
                    onAskGemini={handleAskGemini}
                    isGeminiLoading={isGeminiLoading}
                    geminiError={geminiError}
                    latestAiPrediction={predictions.find(p => p.aiResult)?.aiResult ?? null}
                    accuracy={accuracy}
                    currentPeriodNumber={currentPeriodNumber}
                    countdown={countdown}
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mt-3">
                    <RecentDrawsPanel
                        history={history}
                        setHistory={setHistory}
                        windowSize={windowSize}
                        setWindowSize={setWindowSize}
                        onPasteJson={handlePasteJson}
                    />
                     <ChartsPanel history={history} />
                </div>
                
                <div className="mt-3">
                     <AdvancedToolsPanel
                        rules={rules}
                        setRules={setRules}
                        onSaveEncrypted={(pass) => saveToLocalEncrypted(pass, history)}
                        onLoadEncrypted={async (pass) => {
                            const decryptedHistory = await loadFromLocalEncrypted(pass);
                            if (decryptedHistory) {
                                setHistory(decryptedHistory);
                            }
                        }}
                    />
                </div>
                
                <footer className="text-center text-xs text-slate-500 mt-4 pb-4">
                    Notes: This is a local single-file advanced predictor. Predictions are statistical and probabilistic only — trade responsibly.
                </footer>
            </main>
        </div>
    );
};

export default App;
