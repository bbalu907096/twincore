
import { TwinState, SimulationParams, SimulationResponse, CausalFactor } from './types';

/**
 * DETERMINISTIC INDUSTRIAL SIMULATION ENGINE
 * This mimics a backend API that processes industrial logic.
 */
export const IndustrialAPI = {
  async runSimulation(current: TwinState, params: SimulationParams): Promise<SimulationResponse> {
    // Simulate network latency for realism
    await new Promise(resolve => setTimeout(resolve, 800));

    const months = 6;
    const projected: TwinState[] = [];
    
    let runningInventory = current.inventory;
    let runningSatisfaction = current.customerSatisfaction;

    // Simulation Math Logic
    for (let i = 1; i <= months; i++) {
      // 1. Price Elasticity: Higher price = lower demand (linear elasticity model)
      const elasticity = 1.8;
      const priceEffect = 1 - (params.priceChange / 100) * elasticity;
      
      // 2. Marketing ROI: Logarithmic returns on spend
      const mktEffect = 1 + (Math.log10(1 + params.marketingChange / 100 + 1));
      
      // 3. Base Demand Calculation
      const baseDemand = 450;
      const demand = Math.max(0, baseDemand * priceEffect * mktEffect * (1 + (Math.random() * params.marketVolatility - params.marketVolatility/2) / 100));
      
      // 4. Sales and Inventory Logic
      const sales = Math.min(runningInventory, demand);
      const revenue = sales * (current.price * (1 + params.priceChange / 100));
      
      // Strategy-based restocking
      const restockRate = params.inventoryStrategy === 'lean' ? 0.8 : params.inventoryStrategy === 'balanced' ? 1.0 : 1.3;
      const inflow = baseDemand * restockRate;
      
      runningInventory = Math.max(0, runningInventory - sales + inflow);
      
      // 5. Financials
      const cogs = sales * (current.price * 0.4); // 40% margin base
      const marketingCosts = current.marketingSpend * (1 + params.marketingChange / 100);
      const operatingCosts = 15000 + (runningInventory * 2); // Holding costs included
      const profit = revenue - cogs - marketingCosts - operatingCosts;

      // 6. System Health
      runningSatisfaction = Math.min(100, Math.max(0, runningSatisfaction + (params.priceChange < 0 ? 1 : -1) - (sales < demand ? 5 : 0)));
      const healthScore = Math.min(100, Math.max(0, 100 - (sales < demand ? 20 : 0) - (profit < 0 ? 15 : 0)));

      projected.push({
        month: i,
        inventory: Math.round(runningInventory),
        price: current.price * (1 + params.priceChange / 100),
        demand: Math.round(demand),
        marketingSpend: marketingCosts,
        customerSatisfaction: Number(runningSatisfaction.toFixed(1)),
        revenue: Number(revenue.toFixed(2)),
        profit: Number(profit.toFixed(2)),
        operatingCosts,
        healthScore
      });
    }

    // Causal Diagnosis
    const causalMap: CausalFactor[] = [
      {
        id: 'p_e',
        label: 'Price Elasticity',
        impact: params.priceChange * -1.2,
        direction: params.priceChange > 0 ? 'down' : 'up',
        description: `Price shift is driving a ${Math.abs(params.priceChange * 1.8).toFixed(1)}% delta in market demand.`
      },
      {
        id: 'm_e',
        label: 'Market Outreach',
        impact: params.marketingChange * 0.4,
        direction: params.marketingChange > 0 ? 'up' : 'down',
        description: 'Marketing multiplier is currently showing diminishing returns vs baseline.'
      },
      {
        id: 'i_h',
        label: 'Holding Costs',
        impact: params.inventoryStrategy === 'aggressive' ? -15 : 5,
        direction: params.inventoryStrategy === 'aggressive' ? 'down' : 'up',
        description: 'Capital lock-up in warehouse is impacting net margin efficiency.'
      }
    ];

    return {
      baseline: [], // Logic would fill this with past data
      projected,
      causalMap,
      optimizationAdvice: params.priceChange > 10 
        ? "Warning: Excessive price increase likely to trigger stock churn. Recommend balancing with +15% Marketing." 
        : "Operational state stable. Consider 'Lean' inventory strategy to optimize cash flow.",
      metadata: {
        latency: 800,
        computationTime: "12ms",
        engine: "TwinCore-Deterministic-v3"
      }
    };
  }
};
