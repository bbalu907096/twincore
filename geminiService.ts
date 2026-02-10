
import { GoogleGenAI, Type } from "@google/genai";
import { TwinState, SimulationParams, ScenarioResult } from "./types";

// Always initialize with the named apiKey parameter from process.env.API_KEY directly
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const simulateScenario = async (
  currentState: TwinState,
  params: SimulationParams
): Promise<ScenarioResult> => {
  // Corrected property access: inventoryBuffer -> inventoryStrategy, externalMarketFactor -> marketVolatility
  const prompt = `
    Act as a Digital Twin Simulation Engine for a high-tech retail business.
    
    Current State:
    ${JSON.stringify(currentState, null, 2)}
    
    Proposed Actions:
    - Price Change: ${params.priceChange}%
    - Marketing Spend Change: ${params.marketingChange}%
    - Inventory Strategy: ${params.inventoryStrategy}
    - Market Volatility: ${params.marketVolatility}%
    
    Task:
    1. Simulate the next 6 months of business operations.
    2. Provide a numerical projection for each month.
    3. Analyze the causal relationship between the actions and the outcomes (Explainable AI).
    4. Provide a strategic recommendation based on Reinforcement Learning principles (optimizing for long-term profit and stability).
  `;

  // Use gemini-3-flash-preview for basic reasoning and simulation tasks
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          projection: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                inventory: { type: Type.NUMBER },
                price: { type: Type.NUMBER },
                demand: { type: Type.NUMBER },
                marketingSpend: { type: Type.NUMBER },
                customerSatisfaction: { type: Type.NUMBER },
                revenue: { type: Type.NUMBER },
                profit: { type: Type.NUMBER },
              },
              required: ["inventory", "price", "demand", "revenue", "profit"]
            }
          },
          analysis: { type: Type.STRING },
          recommendation: { type: Type.STRING },
          causalImpacts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                factor: { type: Type.STRING },
                impact: { type: Type.NUMBER },
                explanation: { type: Type.STRING }
              },
              required: ["factor", "impact", "explanation"]
            }
          }
        },
        required: ["projection", "analysis", "recommendation", "causalImpacts"]
      }
    }
  });

  // The .text property is used to extract the response string (do not call as a method)
  return JSON.parse(response.text || "{}") as ScenarioResult;
};
