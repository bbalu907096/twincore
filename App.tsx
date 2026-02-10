
import React, { useState, useEffect, useRef } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';
import { 
  Activity, Settings, Package, Users, DollarSign, Zap, RefreshCw, AlertCircle, Info, Play, 
  Terminal, ShieldCheck, Database, LayoutDashboard, Cpu, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { TwinState, SimulationParams, SimulationResponse } from './types';
import { IndustrialAPI } from './industrialService';

const COLORS = {
  primary: '#0ea5e9',
  secondary: '#6366f1',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  bg: '#020617'
};

const StatCard: React.FC<{ label: string; value: string | number; subValue?: string; trend?: 'up' | 'down'; color?: string }> = ({ label, value, subValue, trend, color = 'blue' }) => (
  <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-lg">
    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">{label}</p>
    <div className="flex items-baseline gap-2">
      <span className="text-2xl font-mono font-bold text-white">{value}</span>
      {trend && (
        <span className={`text-[10px] flex items-center ${trend === 'up' ? 'text-emerald-400' : 'text-rose-400'}`}>
          {trend === 'up' ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
          {subValue}
        </span>
      )}
    </div>
  </div>
);

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>(["[SYS] TwinCore Kernel Booting...", "[SYS] Connection Established with RT-X892"]);
  const [params, setParams] = useState<SimulationParams>({
    priceChange: 0,
    marketingChange: 0,
    inventoryStrategy: 'balanced',
    marketVolatility: 5
  });
  const [data, setData] = useState<SimulationResponse | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev.slice(-15), `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const runSimulation = async () => {
    setLoading(true);
    addLog(`INIT: Computational Simulation Triggered...`);
    try {
      const result = await IndustrialAPI.runSimulation({
        month: 0,
        inventory: 1200,
        price: 89.99,
        demand: 450,
        marketingSpend: 5000,
        customerSatisfaction: 85,
        revenue: 40495,
        profit: 12000,
        operatingCosts: 15000,
        healthScore: 98
      }, params);
      
      setData(result);
      addLog(`SUCCESS: Projection generated in ${result.metadata.computationTime}`);
      if (result.projected[5].healthScore < 80) {
        addLog(`WARN: Stability breach detected in Month 6 projection!`);
      }
    } catch (e) {
      addLog(`ERROR: Simulation Engine Failure.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { runSimulation(); }, []);

  const latest = data?.projected[5];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-300 font-sans selection:bg-sky-500/30">
      {/* Industrial Header */}
      <header className="h-14 border-b border-slate-800 bg-slate-950/50 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-sky-600 rounded flex items-center justify-center">
              <Cpu size={14} className="text-white" />
            </div>
            <h1 className="text-sm font-black tracking-tighter text-white uppercase">TwinCore<span className="text-sky-500">Pro</span></h1>
          </div>
          <nav className="flex gap-4">
            <button className="text-[11px] font-bold text-sky-400 border-b-2 border-sky-500 pb-4 mt-4 transition-all uppercase">Diagnostics</button>
            <button className="text-[11px] font-bold text-slate-500 hover:text-slate-300 pb-4 mt-4 transition-all uppercase">Fleet Monitor</button>
            <button className="text-[11px] font-bold text-slate-500 hover:text-slate-300 pb-4 mt-4 transition-all uppercase">Optimization Lab</button>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[10px] text-emerald-500 font-mono font-bold uppercase tracking-wider">Engine Online</span>
          </div>
          <Settings size={16} className="text-slate-500 cursor-pointer hover:text-white" />
        </div>
      </header>

      <div className="flex h-[calc(100-3.5rem)]">
        {/* Control Panel (Sidebar) */}
        <aside className="w-72 border-r border-slate-800 bg-slate-950/20 p-6 flex flex-col gap-8 overflow-y-auto">
          <div>
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
              <Settings size={12} /> Parameters
            </h2>
            
            <div className="space-y-6">
              <div className="group">
                <div className="flex justify-between text-[11px] mb-2 font-mono">
                  <span className="text-slate-400">Unit Pricing Δ</span>
                  <span className={params.priceChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{params.priceChange}%</span>
                </div>
                <input 
                  type="range" min="-20" max="20"
                  value={params.priceChange}
                  onChange={(e) => setParams(p => ({...p, priceChange: Number(e.target.value)}))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                />
              </div>

              <div className="group">
                <div className="flex justify-between text-[11px] mb-2 font-mono">
                  <span className="text-slate-400">Marketing Spend Δ</span>
                  <span className="text-sky-400">{params.marketingChange}%</span>
                </div>
                <input 
                  type="range" min="-50" max="100"
                  value={params.marketingChange}
                  onChange={(e) => setParams(p => ({...p, marketingChange: Number(e.target.value)}))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-500 block mb-2 font-bold uppercase">Logistics Strategy</label>
                <div className="grid grid-cols-1 gap-2">
                  {(['lean', 'balanced', 'aggressive'] as const).map(s => (
                    <button 
                      key={s}
                      onClick={() => setParams(p => ({...p, inventoryStrategy: s}))}
                      className={`text-[10px] text-left px-3 py-2 rounded border uppercase font-bold transition-all ${params.inventoryStrategy === s ? 'bg-sky-500/10 border-sky-500 text-sky-400' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button 
            onClick={runSimulation}
            disabled={loading}
            className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white text-xs font-black uppercase tracking-widest rounded shadow-lg shadow-sky-950/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="animate-spin" size={14} /> : <Zap size={14} />}
            Synchronize Twin
          </button>

          <div className="mt-auto">
            <h3 className="text-[10px] font-black text-slate-600 uppercase mb-3 flex items-center gap-2">
              <Terminal size={12} /> System Log
            </h3>
            <div className="bg-black/40 border border-slate-800 rounded p-2 h-48 font-mono text-[9px] overflow-y-auto space-y-1">
              {logs.map((log, i) => (
                <div key={i} className={log.includes('WARN') ? 'text-amber-500' : log.includes('ERROR') ? 'text-rose-500' : 'text-slate-500'}>
                  {log}
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-6 overflow-y-auto">
          {/* KPI Dashboard */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <StatCard label="Forecast Revenue" value={`$${latest?.revenue.toLocaleString() || '0'}`} subValue="+12.4%" trend="up" />
            <StatCard label="Operational Profit" value={`$${latest?.profit.toLocaleString() || '0'}`} subValue="-2.1%" trend="down" />
            <StatCard label="Inventory Stock" value={latest?.inventory || 0} color="emerald" />
            <StatCard label="Stability Score" value={`${latest?.healthScore || 0}%`} color="amber" />
          </div>

          <div className="grid grid-cols-12 gap-6">
            {/* Primary Analysis Chart */}
            <div className="col-span-8 space-y-6">
              <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Profitability Horizon</h3>
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2 text-[10px] text-slate-500">
                      <div className="w-2 h-2 rounded-full bg-sky-500" /> Projected Revenue
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" /> Net Profit
                    </div>
                  </div>
                </div>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data?.projected || []}>
                      <defs>
                        <linearGradient id="pRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="month" hide />
                      <YAxis tick={{fill: '#475569', fontSize: 10}} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{backgroundColor: '#0f172a', border: '1px solid #1e293b', fontSize: '12px'}} />
                      <Area type="monotone" dataKey="revenue" stroke="#0ea5e9" strokeWidth={2} fillOpacity={1} fill="url(#pRev)" />
                      <Area type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} fill="transparent" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-4">Demand Sensitivity</h3>
                  <div className="h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data?.projected || []}>
                        <XAxis hide />
                        <YAxis hide />
                        <Bar dataKey="demand" fill="#f59e0b" radius={[2, 2, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-4">Satisfaction Gradient</h3>
                  <div className="h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data?.projected || []}>
                        <XAxis hide />
                        <YAxis domain={[0, 100]} hide />
                        <Area type="step" dataKey="customerSatisfaction" stroke="#6366f1" fill="#6366f120" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Diagnostics Panel */}
            <div className="col-span-4 space-y-6">
              <div className="bg-slate-900/80 border-t-2 border-sky-500 rounded p-5">
                <div className="flex items-center gap-2 mb-4">
                  <ShieldCheck size={16} className="text-sky-500" />
                  <h3 className="text-[11px] font-black uppercase text-white">System Diagnostics</h3>
                </div>
                <div className="space-y-4">
                  {data?.causalMap.map(f => (
                    <div key={f.id} className="group relative">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-bold text-slate-400">{f.label}</span>
                        <span className={`text-[10px] font-mono ${f.impact >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {f.impact > 0 ? '▲' : '▼'} {Math.abs(f.impact).toFixed(1)}
                        </span>
                      </div>
                      <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div className={`h-full ${f.impact >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{width: `${Math.min(100, Math.abs(f.impact) * 5)}%`}} />
                      </div>
                      <p className="mt-2 text-[9px] text-slate-500 italic leading-tight group-hover:text-slate-300 transition-colors">
                        {f.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-sky-950/20 border border-sky-500/20 rounded p-5">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle size={16} className="text-amber-400" />
                  <h3 className="text-[11px] font-black uppercase text-white tracking-widest">Advisory Core</h3>
                </div>
                <p className="text-[11px] text-sky-200/80 leading-relaxed font-mono">
                  {data?.optimizationAdvice || "Standing by for simulation inputs..."}
                </p>
                <div className="mt-4 pt-4 border-t border-sky-500/10 flex justify-end">
                  <button className="text-[9px] bg-sky-500 text-white px-2 py-1 rounded font-bold uppercase hover:bg-sky-400 transition-colors">Apply Strategy</button>
                </div>
              </div>

              <div className="bg-slate-950/50 border border-slate-800 rounded p-4 text-center">
                <Database size={24} className="mx-auto mb-2 text-slate-700" />
                <p className="text-[9px] text-slate-500 uppercase tracking-tighter">Twin State synchronized with node <span className="text-slate-300">#RT-X892-ALPHA</span></p>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Grid Pattern Background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[-1]" 
           style={{backgroundImage: 'radial-gradient(#475569 0.5px, transparent 0.5px)', backgroundSize: '24px 24px'}} />
    </div>
  );
};

export default App;
