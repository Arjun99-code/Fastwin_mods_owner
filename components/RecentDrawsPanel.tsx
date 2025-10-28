
import React from 'react';
import type { Draw } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';

interface RecentDrawsPanelProps {
  history: Draw[];
  setHistory: (history: Draw[]) => void;
  windowSize: number;
  setWindowSize: (size: number) => void;
  onPasteJson: () => void;
}

const colorClass = (color: string) => {
    if (color.toLowerCase().includes('red')) return 'text-red-400';
    if (color.toLowerCase().includes('green')) return 'text-green-400';
    if (color.toLowerCase().includes('violet')) return 'text-violet-400';
    return 'text-slate-300';
};

export const RecentDrawsPanel: React.FC<RecentDrawsPanelProps> = ({ history, setHistory, windowSize, setWindowSize, onPasteJson }) => {
    const handleClear = () => {
        if (window.confirm('Are you sure you want to clear all history?')) {
            setHistory([]);
        }
    };

    return (
        <Card className="bg-gradient-to-br from-teal-900/30 to-blue-900/30 !border-teal-500/30">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="font-bold text-white">Recent Draws</h2>
                    <p className="text-sm text-slate-400">Most recent first</p>
                </div>
                <div className="text-sm text-slate-400 flex items-center gap-2">
                    Window:
                    <select
                        value={windowSize}
                        onChange={(e) => setWindowSize(Number(e.target.value))}
                        className="bg-slate-900/50 border border-slate-700 rounded-md px-2 py-1 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
                    >
                        <option>4</option><option>5</option><option>10</option><option>20</option>
                    </select>
                </div>
            </div>

            <div className="mt-3 max-h-80 overflow-y-auto pr-2">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr>
                            <th className="p-2 text-xs font-semibold text-slate-400 border-b border-dashed border-slate-700">Issue</th>
                            <th className="p-2 text-xs font-semibold text-slate-400 border-b border-dashed border-slate-700">Number</th>
                            <th className="p-2 text-xs font-semibold text-slate-400 border-b border-dashed border-slate-700">Color</th>
                            <th className="p-2 text-xs font-semibold text-slate-400 border-b border-dashed border-slate-700 hidden sm:table-cell">Time</th>
                        </tr>
                    </thead>
                    <tbody>
                        {history.slice(0, 100).map((draw, index) => (
                            <tr key={draw.issueNumber || index} className="odd:bg-teal-500/5 even:bg-blue-500/5">
                                <td className="p-2 text-sm text-slate-300">{draw.issueNumber}</td>
                                <td className="p-2 text-sm text-slate-200 font-bold text-center">{draw.number}</td>
                                <td className={`p-2 text-sm font-semibold ${colorClass(draw.color)}`}>{draw.color.toUpperCase()}</td>
                                <td className="p-2 text-xs text-slate-500 hidden sm:table-cell">{draw.time}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex gap-2 mt-3">
                <Button variant="ghost" onClick={onPasteJson}>Paste JSON</Button>
                <Button variant="ghost" onClick={handleClear}>Clear</Button>
            </div>
        </Card>
    );
};
