
import type { Draw, Weights, Rule, PredictionResult, PredictionStrategy, Accuracy } from '../types';

export const getRecent = (history: Draw[], n: number): Draw[] => {
    return history.slice(0, n).map(x => ({ ...x, number: String(x.number), color: String(x.color || deriveColorFromNumber(x.number)) }));
};

export const incrementIssue = (issue: string): string => {
    if (!issue || typeof issue !== 'string') return issue;
    // Standard case: YYYYMMDDXXX...
    const match = issue.match(/(.*?)(\d+)$/);
    if (match) {
        const prefix = match[1];
        const numPart = match[2];
        // Handle date-based prefixes where the number resets daily
        const today = new Date();
        const yyyymmdd = `${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, '0')}${today.getDate().toString().padStart(2, '0')}`;
        if (prefix.includes(yyyymmdd)) {
            const nextNum = parseInt(numPart, 10) + 1;
            return prefix + String(nextNum).padStart(numPart.length, '0');
        }
        // If not today's date, it might be a new day, but incrementing is the safest default
         const nextNum = parseInt(numPart, 10) + 1;
         return prefix + String(nextNum).padStart(numPart.length, '0');
    }
    // Fallback for purely numeric issue strings
    if (/^\d+$/.test(issue)) {
        return String(parseInt(issue, 10) + 1);
    }
    // Fallback for non-standard formats
    return issue + '-next';
};


export const deriveColorFromNumber = (num: string | number | undefined): string => {
    if (num === undefined || num === null || num === '') return '';
    const n = parseInt(String(num), 10);
    if (isNaN(n)) return '';
    const lastDigit = n % 10;
    if (lastDigit === 0) return 'violet red';
    if (lastDigit === 5) return 'violet green';
    if ([1, 3, 7, 9].includes(lastDigit)) return 'green';
    if ([2, 4, 6, 8].includes(lastDigit)) return 'red';
    return '';
};

const freqStrategy: PredictionStrategy = (recent) => {
    const colorCount: { [key: string]: number } = { red: 0, green: 0, violet: 0 };
    const numCount: { [key: string]: number } = {};
    for (const it of recent) {
        if (it.color.includes('red')) colorCount.red++;
        if (it.color.includes('green')) colorCount.green++;
        if (it.color.includes('violet')) colorCount.violet++;
        numCount[it.number] = (numCount[it.number] || 0) + 1;
    }
    const color = Object.keys(colorCount).reduce((a, b) => colorCount[a] >= colorCount[b] ? a : b);
    const colorConf = Math.round((colorCount[color] / Math.max(1, recent.length)) * 100);
    const number = Object.keys(numCount).length ? Object.keys(numCount).reduce((a, b) => numCount[a] >= numCount[b] ? a : b) : '-';
    const numConf = Math.round(((numCount[number] || 0) / Math.max(1, recent.length)) * 100);
    return { color, colorConf, number, numConf };
};

const recencyStrategy: PredictionStrategy = (recent) => {
    const N = recent.length;
    const weights = [...Array(N)].map((_, i) => Math.pow(1.8, N - i - 1));
    const colorScore: { [key: string]: number } = { red: 0, green: 0, violet: 0 };
    const numScore: { [key: string]: number } = {};
    for (let i = 0; i < N; i++) {
        const it = recent[i]; const w = weights[i];
        if (it.color.includes('red')) colorScore.red += w;
        if (it.color.includes('green')) colorScore.green += w;
        if (it.color.includes('violet')) colorScore.violet += w;
        numScore[it.number] = (numScore[it.number] || 0) + w;
    }
    const totalColorScore = Object.values(colorScore).reduce((s, x) => s + x, 0) || 1;
    const totalNumScore = Object.values(numScore).reduce((s, x) => s + x, 0) || 1;

    const color = Object.keys(colorScore).reduce((a, b) => colorScore[a] >= colorScore[b] ? a : b);
    const colorConf = Math.round((colorScore[color] / totalColorScore) * 100);
    const number = Object.keys(numScore).length ? Object.keys(numScore).reduce((a, b) => numScore[a] >= numScore[b] ? a : b) : '-';
    const numConf = Math.round(((numScore[number] || 0) / totalNumScore) * 100);
    return { color, colorConf, number, numConf };
};

const patternStrategy: PredictionStrategy = (recent) => {
    const seq = recent.map(r => `${r.number}|${r.color.toLowerCase().split(' ')[0]}`); // Use primary color for pattern
    const maxK = Math.min(6, Math.floor(seq.length / 2));
    for (let k = maxK; k >= 1; k--) {
        const tail = seq.slice(0, k);
        for (let i = k; i < seq.length - k; i++) {
            if (seq.slice(i, i + k).join(',') === tail.join(',')) {
                const next = seq[i-1];
                if (next) {
                    const parts = next.split('|');
                    return { color: parts[1], colorConf: 60, number: parts[0], numConf: 60 };
                }
            }
        }
    }
    return freqStrategy(recent);
};

export const blendPredictions = (recent: Draw[], weights: Weights, rules: Rule[], accuracy: Accuracy): PredictionResult | null => {
    if (!recent.length) {
        return null;
    }

    const freq = freqStrategy(recent);
    const rec = recencyStrategy(recent);
    const pat = patternStrategy(recent);

    const { freq: wf, rec: wr, pattern: wp } = weights;
    const sumW = Math.max(1e-6, wf + wr + wp);
    const nwf = wf / sumW, nwr = wr / sumW, nwp = wp / sumW;

    const scoreColor: { [key: string]: number } = { red: 0, green: 0, violet: 0 };
    if (scoreColor[freq.color] !== undefined) scoreColor[freq.color] += nwf * (freq.colorConf || 50);
    if (scoreColor[rec.color] !== undefined) scoreColor[rec.color] += nwr * (rec.colorConf || 50);
    if (scoreColor[pat.color] !== undefined) scoreColor[pat.color] += nwp * (pat.colorConf || 50);

    let finalColor = Object.keys(scoreColor).reduce((a, b) => scoreColor[a] >= scoreColor[b] ? a : b);
    let finalColorConf = Math.min(99, Math.round((scoreColor[finalColor] / (nwf*50 + nwr*50 + nwp*50 || 1)) * 100));

    const candidateNums = new Set([freq.number, rec.number, pat.number]);
    const numScores: { [key: string]: number } = {};
    for (const c of candidateNums) {
        if (!c || c === '-') continue;
        let sc = 0;
        if (c === freq.number) sc += nwf * (freq.numConf || 30);
        if (c === rec.number) sc += nwr * (rec.numConf || 30);
        if (c === pat.number) sc += nwp * (pat.numConf || 30);
        numScores[c] = (numScores[c] || 0) + sc;
    }

    let finalNum = '-';
    let finalNumScore = 0;
    for (const k in numScores) {
        if (numScores[k] > finalNumScore) {
            finalNumScore = numScores[k];
            finalNum = k;
        }
    }
    let finalNumConf = Math.min(99, Math.round((finalNumScore / (nwf*30 + nwr*30 + nwp*30 || 1)) * 100));
    
    // DYNAMIC CONFIDENCE ADJUSTMENT
    if (accuracy.statistical.total > 10) { // Only adjust if we have a reasonable sample size
        const colorAccuracyPercent = accuracy.statistical.color / accuracy.statistical.total;
        const numberAccuracyPercent = accuracy.statistical.number / accuracy.statistical.total;

        // Scale confidence: if accuracy is 0%, confidence is halved. If 100%, it's unchanged.
        const colorModifier = 0.5 + (0.5 * colorAccuracyPercent);
        const numberModifier = 0.5 + (0.5 * numberAccuracyPercent);

        finalColorConf = Math.round(finalColorConf * colorModifier);
        finalNumConf = Math.round(finalNumConf * numberModifier);
    }


    let bs: 'BIG' | 'SMALL' | '-' = '-';
    const numVal = parseInt(finalNum, 10);
    if (!isNaN(numVal)) {
        bs = numVal >= 5 ? 'BIG' : 'SMALL';
    }

    // Rules override
    for (const r of rules || []) {
        try {
            if (r.if && r.then) {
                let match = true;
                const lastDraw = recent[0];
                if (r.if.lastColor && lastDraw) {
                    match = match && lastDraw.color.toLowerCase().includes(r.if.lastColor.toLowerCase());
                }
                if (r.if.count && lastDraw) {
                    const checkColor = r.if.lastColor?.toLowerCase() ?? lastDraw.color.toLowerCase().split(' ')[0];
                    const streak = recent.slice(0, r.if.count).every(d => d.color.toLowerCase().includes(checkColor));
                    match = match && streak;
                }
                if (match) {
                    if (r.then.predictColor) finalColor = r.then.predictColor;
                    if (r.then.predictNumber) finalNum = String(r.then.predictNumber);
                }
            }
        } catch (e) { console.warn('rule error', e); }
    }

    return { color: finalColor, colorConf: finalColorConf, number: finalNum, numConf: finalNumConf, bs };
};
