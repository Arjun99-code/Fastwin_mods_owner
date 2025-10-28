import { GoogleGenAI, Type } from '@google/genai';
import type { Draw, PredictionResult, Weights, GeminiPrediction } from '../types';

export async function getGeminiPrediction(
  recentHistory: Draw[],
  statisticalPrediction: PredictionResult,
  weights: Weights
): Promise<GeminiPrediction> {
    if (!process.env.API_KEY) {
      throw new Error("API key is not configured. Please set the API_KEY environment variable.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const historyString = recentHistory.map(d => `${d.issueNumber}: Number ${d.number}, Color ${d.color}`).join('\n');

    const prompt = `
You are an expert Wingo game analyst. Based on the following recent draw history and a statistical prediction, provide your own prediction and reasoning.

**Recent Draw History (most recent first):**
${historyString}

**Current Statistical Prediction:**
- Predicted Color: ${statisticalPrediction.color} (Confidence: ${statisticalPrediction.colorConf}%)
- Predicted Number: ${statisticalPrediction.number} (Confidence: ${statisticalPrediction.numConf}%)
- Predicted Size: ${statisticalPrediction.bs}

**Statistical Model Weights:**
- Frequency: ${weights.freq}
- Recency: ${weights.rec}
- Pattern: ${weights.pattern}

Analyze the history for trends, streaks, and patterns that the statistical model might have missed. For example, look for alternating colors, repeating numbers, or runs of BIG/SMALL. Provide your own prediction and a brief justification. Your response must be in the specified JSON format.
`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    predictedColor: { type: Type.STRING, description: 'Your predicted color (red, green, or violet).' },
                    predictedNumber: { type: Type.STRING, description: 'Your predicted number (0-9).' },
                    predictedSize: { type: Type.STRING, description: 'Your predicted size (BIG or SMALL).' },
                    reasoning: { type: Type.STRING, description: 'A brief explanation for your prediction, highlighting any patterns you observed.' },
                },
                required: ['predictedColor', 'predictedNumber', 'predictedSize', 'reasoning'],
            },
        },
    });

    try {
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        // Basic validation
        if (result && typeof result.predictedColor === 'string' && typeof result.reasoning === 'string') {
          return result as GeminiPrediction;
        }
        throw new Error("Parsed JSON is missing required fields.");
    } catch (e) {
        console.error("Failed to parse Gemini response:", response.text, e);
        throw new Error("Received an invalid or malformed response from the AI model.");
    }
}
