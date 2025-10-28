import React, { useRef, useEffect, useState } from 'react';
import type { Draw } from '../types';
import { Card } from './ui/Card';
import { getRecent } from '../services/predictionService';

interface BarRect {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  value: number;
}

interface TooltipState {
  show: boolean;
  content: string;
  x: number;
  y: number;
}

const animateCanvas = (draw: (progress: number) => void) => {
    const duration = 500;
    let start: number;
    const step = (timestamp: number) => {
        if (start === undefined) {
            start = timestamp;
        }
        const elapsed = timestamp - start;
        const progress = Math.min(elapsed / duration, 1);
        draw(progress);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
};

const drawColorChart = (
    canvas: HTMLCanvasElement, 
    history: Draw[], 
    progress: number, 
    activeIndex: number | null
): BarRect[] => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return [];

    const recent = getRecent(history, 30);
    const counts = { red: 0, green: 0, violet: 0 };
    for (const r of recent) {
        const c = r.color.toLowerCase();
        if (c.includes('red')) counts.red++;
        else if (c.includes('green')) counts.green++;
        else if (c.includes('violet')) counts.violet++;
    }
    const total = Math.max(1, counts.red + counts.green + counts.violet);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const w = canvas.width / 3 - 15;
    const baseY = canvas.height - 20;
    const colors = [
        { name: 'red', count: counts.red, style: '#ff6b6b', highlight: '#ff8c8c' },
        { name: 'green', count: counts.green, style: '#39e0c1', highlight: '#5ce8d1' },
        { name: 'violet', count: counts.violet, style: '#b58cff', highlight: '#c8a8ff' },
    ];
    
    const barRects: BarRect[] = [];

    colors.forEach((color, i) => {
        const h = Math.round((color.count / total) * (canvas.height - 50)) * progress;
        const x = 10 + i * (w + 15);
        const y = baseY - h;
        
        ctx.fillStyle = i === activeIndex ? color.highlight : color.style;
        ctx.fillRect(x, y, w, h);
        
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${color.name.toUpperCase()}`, x + w/2, baseY + 14);

        barRects.push({ x, y, width: w, height: h, label: color.name.toUpperCase(), value: color.count });
    });
    return barRects;
};

const drawNumChart = (
    canvas: HTMLCanvasElement, 
    history: Draw[], 
    progress: number, 
    activeIndex: number | null
): BarRect[] => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return [];

    const recent = getRecent(history, 50);
    const counts: { [key: string]: number } = {};
    for (let i = 0; i <= 9; i++) counts[String(i)] = 0;
    for (const r of recent) {
        if (counts[r.number] !== undefined) {
           counts[r.number]++;
        }
    }
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const keys = Object.keys(counts);
    const barW = canvas.width / keys.length - 4;
    
    const barRects: BarRect[] = [];
    
    keys.forEach((key, i) => {
        const h = Math.round((counts[key] / (recent.length || 1)) * (canvas.height - 30)) * progress;
        const x = 4 + i * (barW + 3);
        const y = canvas.height - h - 20;

        ctx.fillStyle = i === activeIndex ? '#aaccff' : '#88aaff';
        ctx.fillRect(x, y, barW, h);
        
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(key, x + barW / 2, canvas.height - 6);

        barRects.push({ x, y, width: barW, height: h, label: `Number ${key}`, value: counts[key] });
    });
    return barRects;
};

// FIX: Define the props interface for the ChartsPanel component.
interface ChartsPanelProps {
    history: Draw[];
}

export const ChartsPanel: React.FC<ChartsPanelProps> = ({ history }) => {
    const colorCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const numCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const colorBarRectsRef = useRef<BarRect[]>([]);
    const numBarRectsRef = useRef<BarRect[]>([]);
    
    const [tooltip, setTooltip] = useState<TooltipState>({ show: false, content: '', x: 0, y: 0 });
    const [activeColorIndex, setActiveColorIndex] = useState<number | null>(null);
    const [activeNumIndex, setActiveNumIndex] = useState<number | null>(null);

    // Effect for initial animation and updates on history change
    useEffect(() => {
        const colorCanvas = colorCanvasRef.current;
        const numCanvas = numCanvasRef.current;

        const runAnimations = () => {
            if (colorCanvas) {
                animateCanvas((progress) => {
                    const rects = drawColorChart(colorCanvas, history, progress, activeColorIndex);
                    if (progress === 1) colorBarRectsRef.current = rects;
                });
            }
            if (numCanvas) {
                animateCanvas((progress) => {
                    const rects = drawNumChart(numCanvas, history, progress, activeNumIndex);
                    if (progress === 1) numBarRectsRef.current = rects;
                });
            }
        };

        runAnimations();
    }, [history]);

    // Effect for handling hover highlights on color chart
    useEffect(() => {
        const colorCanvas = colorCanvasRef.current;
        if (colorCanvas) {
            drawColorChart(colorCanvas, history, 1, activeColorIndex);
        }
    }, [activeColorIndex, history]);

    // Effect for handling hover highlights on number chart
    useEffect(() => {
        const numCanvas = numCanvasRef.current;
        if (numCanvas) {
            drawNumChart(numCanvas, history, 1, activeNumIndex);
        }
    }, [activeNumIndex, history]);

    const handleMouseMove = (
        e: React.MouseEvent<HTMLCanvasElement>, 
        chartType: 'color' | 'number'
    ) => {
        const canvas = e.currentTarget;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const barRects = chartType === 'color' ? colorBarRectsRef.current : numBarRectsRef.current;
        let foundBarIndex = -1;

        for (let i = 0; i < barRects.length; i++) {
            const bar = barRects[i];
            if (x >= bar.x && x <= bar.x + bar.width && y >= bar.y && y <= bar.y + bar.height) {
                 foundBarIndex = i;
                 break;
            }
        }
        
        if (foundBarIndex !== -1) {
             const bar = barRects[foundBarIndex];
             if (chartType === 'color') {
                setActiveColorIndex(foundBarIndex);
            } else {
                setActiveNumIndex(foundBarIndex);
            }
            setTooltip({
                show: true,
                content: `${bar.label}: ${bar.value}`,
                x: e.clientX,
                y: e.clientY,
            });
        } else {
             if (chartType === 'color' && activeColorIndex !== null) setActiveColorIndex(null);
             if (chartType === 'number' && activeNumIndex !== null) setActiveNumIndex(null);
             setTooltip(prev => ({ ...prev, show: false }));
        }
    };
    
    const handleMouseOut = () => {
        setActiveColorIndex(null);
        setActiveNumIndex(null);
        setTooltip(prev => ({ ...prev, show: false }));
    };

    return (
        <Card>
             {tooltip.show && (
                <div 
                    className="fixed z-10 p-2 text-xs text-white bg-slate-800 rounded-md shadow-lg pointer-events-none"
                    style={{ 
                        left: tooltip.x + 15,
                        top: tooltip.y - 30,
                    }}
                >
                    {tooltip.content}
                </div>
            )}
            <h2 className="font-bold text-white">Live Charts</h2>
            <p className="text-sm text-slate-400">Hover over bars for details</p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <canvas 
                    ref={colorCanvasRef} 
                    onMouseMove={(e) => handleMouseMove(e, 'color')}
                    onMouseOut={handleMouseOut}
                    width="400" height="140" className="w-full h-auto rounded-md cursor-pointer"
                ></canvas>
                <canvas 
                    ref={numCanvasRef} 
                    onMouseMove={(e) => handleMouseMove(e, 'number')}
                    onMouseOut={handleMouseOut}
                    width="400" height="140" className="w-full h-auto rounded-md cursor-pointer"
                ></canvas>
            </div>
        </Card>
    );
};
