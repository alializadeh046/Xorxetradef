
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export interface AnalysisResult {
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  score: number;
  summary: string;
  recommendation: 'BUY' | 'SELL' | 'HOLD';
}

export const analyzeSentiment = async (pair: string, news: string[]): Promise<AnalysisResult | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Perform a detailed sentiment and fundamental analysis for the crypto asset ${pair}. 
      Context of recent news: ${news.join(". ")}.
      Analyze technical implications and social sentiment.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: { type: Type.STRING, description: "BULLISH, BEARISH, or NEUTRAL" },
            score: { type: Type.NUMBER, description: "Confidence score from 0-100" },
            summary: { type: Type.STRING, description: "A concise 1-2 sentence market analysis summary" },
            recommendation: { type: Type.STRING, description: "BUY, SELL, or HOLD" }
          },
          required: ["sentiment", "score", "summary", "recommendation"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result as AnalysisResult;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return null;
  }
};

export const getMarketIntelligence = async (pair: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `What are the current major drivers for ${pair}? Provide a 3-point bulleted list of fundamental events.`,
            config: { thinkingConfig: { thinkingBudget: 0 } }
        });
        return response.text || "Intelligence feed unavailable.";
    } catch (e) {
        return "Failed to fetch market intelligence.";
    }
}
