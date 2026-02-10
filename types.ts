
export interface TwinState {
  month: number;
  inventory: number;
  price: number;
  demand: number;
  marketingSpend: number;
  customerSatisfaction: number;
  revenue: number;
  profit: number;
  operatingCosts: number;
  healthScore: number; // 0-100 system stability
}

export interface CausalFactor {
  id: string;
  label: string;
  impact: number;
  direction: 'up' | 'down';
  description: string;
}

export interface SimulationResponse {
  baseline: TwinState[];
  projected: TwinState[];
  causalMap: CausalFactor[];
  optimizationAdvice: string;
  metadata: {
    latency: number;
    computationTime: string;
    engine: string;
  };
}

export interface SimulationParams {
  priceChange: number;
  marketingChange: number;
  inventoryStrategy: 'lean' | 'balanced' | 'aggressive';
  marketVolatility: number;
}

// Added ScenarioResult interface to resolve import error in geminiService.ts
export interface ScenarioResult {
  projection: Partial<TwinState>[];
  analysis: string;
  recommendation: string;
  causalImpacts: {
    factor: string;
    impact: number;
    explanation: string;
  }[];
}
