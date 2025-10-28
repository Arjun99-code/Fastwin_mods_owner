
export interface Draw {
  issueNumber: string;
  number: string;
  color: string;
  time: string;
}

export interface PredictionResult {
  color: string;
  colorConf: number;
  number: string;
  numConf: number;
  bs: 'BIG' | 'SMALL' | '-';
}

export interface StoredPrediction {
  time: number;
  issueNumber: string; // The issue this prediction is FOR
  result: PredictionResult;
  aiResult?: GeminiPrediction; // Optional AI prediction for the same issue
  window: number;
  source: {
    freq: PredictionResult;
    rec: PredictionResult;
    pat: PredictionResult;
  };
}


export interface Weights {
  freq: number;
  rec: number;
  pattern: number;
}

export type PredictionStrategy = (recent: Draw[]) => Omit<PredictionResult, 'bs'>;

export interface Rule {
  if: {
    lastColor?: string;
    count?: number;
  };
  then: {
    predictColor?: string;
    predictNumber?: string;
  };
}

export interface GeminiPrediction {
  predictedColor: string;
  predictedNumber: string;
  predictedSize: 'BIG' | 'SMALL';
  reasoning: string;
}

export interface AccuracyType {
  color: number;
  number: number;
  total: number;
}

export interface Accuracy {
  statistical: AccuracyType;
  ai: AccuracyType;
}

export interface FeedbackEntry {
  type: 'Suggestion' | 'Bug Report' | 'General';
  message: string;
  timestamp: number;
}
