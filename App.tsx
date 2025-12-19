
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  TrendingUp, 
  Activity, 
  Settings, 
  List, 
  BarChart3, 
  ShieldCheck, 
  Play, 
  Square, 
  Zap, 
  MessageSquare, 
  Globe,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Bell
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { BotStatus, TradingMode, Trade, Signal, MarketStats, BotSettings } from './types';
import { analyzeSentiment, getMarketIntelligence, AnalysisResult } from './geminiService';

// --- Components ---

const StatCard = ({ title, value, subValue, trend, icon: Icon }: any) => (
  <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl hover:border-emerald-500/30 transition-all group">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-emerald-500/10 group-hover:text-emerald-400 transition-colors">
        <Icon size={20} className="text-slate-400 group-hover:text-emerald-400" />
      </div>
      {trend !== undefined && (
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${trend >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
          {trend >= 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
    <h3 className="text-slate-400 text-sm font-medium">{title}</h3>
    <div className="flex items-baseline gap-2 mt-1">
      <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
      {subValue && <span className="text-slate-500 text-xs font-mono">{subValue}</span>}
    </div>
  </div>
);

const SectionHeader = ({ title, description }: { title: string, description?: string }) => (
  <div className="mb-6">
    <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
      {title}
    </h2>
    {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
  </div>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'trades' | 'news' | 'settings'>('dashboard');
  const [status, setStatus] = useState<BotStatus>(BotStatus.RUNNING);
  const [mode, setMode] = useState<TradingMode>(TradingMode.DRY_RUN);
  const [selectedPair, setSelectedPair] = useState('BTC/USDT');
  const [intelligence, setIntelligence] = useState<string>('');
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  
  // Mock Stats Data
  const [marketStats, setMarketStats] = useState<MarketStats[]>([
    { pair: 'BTC/USDT', price: 96420.50, change24h: 2.45, volume: 1450000000, high24h: 98000, low24h: 93500 },
    { pair: 'ETH/USDT', price: 3450.12, change24h: -1.2, volume: 850000000, high24h: 3600, low24h: 3420 },
    { pair: 'SOL/USDT', price: 185.35, change24h: 5.12, volume: 420000000, high24h: 190, low24h: 175 },
    { pair: 'LINK/USDT', price: 18.22, change24h: 0.5, volume: 120000000, high24h: 18.5, low24h: 17.8 },
  ]);

  const [trades, setTrades] = useState<Trade[]>([
    { id: '1', pair: 'BTC/USDT', type: 'BUY', entryPrice: 94200, currentPrice: 96420.50, amount: 0.12, timestamp: Date.now() - 3600000, pnl: 266.46, pnlPercent: 2.35, status: 'OPEN' },
    { id: '2', pair: 'SOL/USDT', type: 'BUY', entryPrice: 175, currentPrice: 185.35, amount: 50, timestamp: Date.now() - 7200000, pnl: 517.50, pnlPercent: 5.91, status: 'OPEN' },
  ]);

  const [chartData] = useState(() => Array.from({ length: 24 }, (_, i) => ({
    time: `${i}:00`,
    price: 90000 + Math.random() * 8000,
    volume: Math.random() * 500
  })));

  const [settings, setSettings] = useState<BotSettings>({
    exchange: 'GATE_IO',
    stakeAmount: 100,
    maxOpenTrades: 5,
    stopLoss: 2.5,
    takeProfit: 5.0,
    tradingMode: TradingMode.DRY_RUN,
    riskTolerance: 'MEDIUM'
  });

  // Load Gemini Market Intelligence
  useEffect(() => {
    const fetchIntel = async () => {
        setLoadingAnalysis(true);
        const data = await getMarketIntelligence(selectedPair);
        setIntelligence(data);
        setLoadingAnalysis(false);
    };
    fetchIntel();
  }, [selectedPair]);

  const toggleBot = () => {
    setStatus(status === BotStatus.RUNNING ? BotStatus.STOPPED : BotStatus.RUNNING);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'trades', label: 'Live Trades', icon: Activity },
    { id: 'news', label: 'Sentinel Intel', icon: Globe },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 font-sans selection:bg-emerald-500/30">
      
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-900 bg-slate-950 flex flex-col z-50">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-900/40">
              <ShieldCheck className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">Sentinel Pro</h1>
              <p className="text-[10px] uppercase tracking-widest text-emerald-500 font-bold">Trading Systems</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeTab === item.id 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_-5px_rgba(16,185,129,0.3)]' 
                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'
                }`}
              >
                <item.icon size={18} />
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 space-y-4">
          <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-slate-500 font-medium">Bot Status</span>
              <div className={`w-2 h-2 rounded-full ${status === BotStatus.RUNNING ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)] animate-pulse' : 'bg-slate-700'}`}></div>
            </div>
            <p className={`text-sm font-bold uppercase ${status === BotStatus.RUNNING ? 'text-emerald-400' : 'text-slate-400'}`}>{status}</p>
          </div>
          
          <button 
            onClick={toggleBot}
            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all ${
              status === BotStatus.RUNNING 
                ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' 
                : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/30'
            }`}
          >
            {status === BotStatus.RUNNING ? <Square size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
            {status === BotStatus.RUNNING ? 'Stop Engine' : 'Resume Engine'}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-[#020617] relative">
        <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 h-16 flex items-center justify-between px-8">
          <div className="flex items-center gap-6">
            <div className="flex gap-4">
              {marketStats.map(stat => (
                <div key={stat.pair} className="flex flex-col">
                  <span className="text-[10px] text-slate-500 font-bold uppercase">{stat.pair.split('/')[0]}</span>
                  <span className="text-xs font-mono font-medium text-slate-300">${stat.price.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-lg border border-slate-800">
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${mode === TradingMode.DRY_RUN ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    {mode.replace('_', ' ')}
                </span>
                <span className="text-xs font-mono text-slate-400">Bal: $15,240.40</span>
             </div>
             <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg transition-all relative">
                <Bell size={20} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full border-2 border-slate-950"></span>
             </button>
             <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                <span className="text-xs font-bold text-slate-400">JD</span>
             </div>
          </div>
        </header>

        <div className="p-8">
          {activeTab === 'dashboard' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard title="Today's PnL" value="+$784.12" subValue="2.45%" trend={12.5} icon={TrendingUp} />
                <StatCard title="Win Rate" value="68.4%" subValue="Last 30d" trend={2.1} icon={ShieldCheck} />
                <StatCard title="Active Signals" value="12" subValue="Strong Buy: 4" trend={0} icon={Zap} />
                <StatCard title="Total Volume" value="$2.4M" subValue="All Time" trend={4.8} icon={BarChart3} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chart Section */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm overflow-hidden">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        Market Overview
                        <select 
                          className="bg-transparent text-emerald-400 text-sm font-bold border-none focus:ring-0 cursor-pointer"
                          value={selectedPair}
                          onChange={(e) => setSelectedPair(e.target.value)}
                        >
                          {marketStats.map(s => <option key={s.pair} value={s.pair}>{s.pair}</option>)}
                        </select>
                      </h3>
                      <p className="text-slate-500 text-xs mt-1">Real-time spot price aggregator</p>
                    </div>
                    <div className="flex bg-slate-800 p-1 rounded-lg">
                        {['1H', '4H', '1D', '1W'].map(t => (
                            <button key={t} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${t === '1H' ? 'bg-slate-950 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}>
                                {t}
                            </button>
                        ))}
                    </div>
                  </div>

                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                        <XAxis dataKey="time" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                            itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
                        />
                        <Area type="monotone" dataKey="price" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorPrice)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Sentinel Intelligence Panel */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Zap size={18} className="text-amber-400" />
                            Sentinel AI
                        </h3>
                        {loadingAnalysis && <RefreshCw size={14} className="text-emerald-500 animate-spin" />}
                    </div>

                    <div className="flex-1 space-y-6">
                        <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-bold uppercase text-emerald-500 tracking-wider">AI Sentiment</span>
                                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">Bullish</span>
                            </div>
                            <p className="text-sm text-slate-300 leading-relaxed italic">
                                "Market indicates accumulation patterns near $95k. Relative strength is decoupling from macro-equities."
                            </p>
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Market Intelligence</h4>
                            {loadingAnalysis ? (
                                <div className="space-y-3">
                                    <div className="h-4 bg-slate-800 rounded animate-pulse"></div>
                                    <div className="h-4 bg-slate-800 rounded animate-pulse w-3/4"></div>
                                    <div className="h-4 bg-slate-800 rounded animate-pulse w-5/6"></div>
                                </div>
                            ) : (
                                <div className="text-xs text-slate-400 space-y-3 whitespace-pre-line font-mono leading-relaxed">
                                    {intelligence}
                                </div>
                            )}
                        </div>
                    </div>

                    <button className="mt-6 w-full py-3 bg-slate-800 hover:bg-slate-750 text-slate-200 text-sm font-bold rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-2">
                        <MessageSquare size={16} />
                        Detailed Analysis
                    </button>
                </div>
              </div>

              {/* Active Trades Table Preview */}
              <div className="mt-8 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="font-bold text-white">Live Positions</h3>
                    <button className="text-sm text-emerald-400 font-bold hover:underline" onClick={() => setActiveTab('trades')}>View All</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-[10px] text-slate-500 uppercase tracking-widest bg-slate-950/50">
                                <th className="px-6 py-4">Asset</th>
                                <th className="px-6 py-4">Entry</th>
                                <th className="px-6 py-4">Current</th>
                                <th className="px-6 py-4">Size</th>
                                <th className="px-6 py-4 text-right">PnL</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {trades.map(trade => (
                                <tr key={trade.id} className="hover:bg-slate-800/30 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center font-bold text-xs text-slate-400">{trade.pair.charAt(0)}</div>
                                            <span className="font-bold text-sm text-slate-200">{trade.pair}</span>
                                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${trade.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>{trade.type}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-mono text-slate-400">${trade.entryPrice.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-sm font-mono text-slate-400">${trade.currentPrice.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-sm font-mono text-slate-400">{trade.amount} {trade.pair.split('/')[0]}</td>
                                    <td className={`px-6 py-4 text-sm font-mono text-right font-bold ${trade.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                        <div className="flex flex-col items-end">
                                            <span>{trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}</span>
                                            <span className="text-[10px] opacity-80">{trade.pnlPercent}%</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">Active</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'trades' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <SectionHeader title="Live Positions" description="Manage and monitor all currently active market orders." />
                {/* Trade management tools */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                    <div className="p-6 bg-slate-950/30 border-b border-slate-800 flex justify-between items-center">
                        <div className="flex gap-4">
                            <input 
                                type="text" 
                                placeholder="Filter pairs..." 
                                className="bg-slate-950 border border-slate-800 text-xs text-slate-200 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50 w-64" 
                            />
                            <div className="flex bg-slate-950 rounded-lg p-0.5 border border-slate-800">
                                <button className="px-3 py-1.5 text-xs font-bold bg-slate-800 text-white rounded-md">Open</button>
                                <button className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-300">Closed</button>
                            </div>
                        </div>
                        <button className="flex items-center gap-2 px-4 py-2 bg-rose-600/10 text-rose-500 hover:bg-rose-600/20 rounded-lg text-xs font-bold border border-rose-500/20 transition-all">
                            Force Sell All
                        </button>
                    </div>
                    {/* Reuse the trade table from dashboard here, but maybe with more controls */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="text-[10px] text-slate-500 uppercase tracking-widest bg-slate-950/50">
                                    <th className="px-6 py-4">Asset / Type</th>
                                    <th className="px-6 py-4">Entry Details</th>
                                    <th className="px-6 py-4">PnL Tracking</th>
                                    <th className="px-6 py-4">Duration</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {trades.map(trade => (
                                    <tr key={trade.id} className="hover:bg-slate-800/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-sm text-slate-200">{trade.pair}</span>
                                                    <span className={`text-[10px] font-bold ${trade.type === 'BUY' ? 'text-emerald-500' : 'text-rose-500'}`}>Spot {trade.type}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-mono text-slate-300">${trade.entryPrice.toLocaleString()}</span>
                                                <span className="text-[10px] text-slate-500">{trade.amount} units</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className={`flex items-center gap-2 text-sm font-bold ${trade.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                {trade.pnl >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                                                <span>${trade.pnl.toFixed(2)} ({trade.pnlPercent}%)</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-slate-500 font-mono">
                                            2h 45m 12s
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button className="p-2 bg-slate-800 text-slate-400 hover:text-white rounded-lg border border-slate-700 transition-all">
                                                    <Settings size={14} />
                                                </button>
                                                <button className="px-3 py-1.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-[10px] font-bold border border-rose-500/20 rounded-lg transition-all">
                                                    Market Sell
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
             </div>
          )}

          {activeTab === 'news' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <SectionHeader title="Sentinel Intel" description="Multi-source market intelligence powered by Gemini AI. We combine News, Social Sentiment, and Technical analysis." />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Globe size={16} /> Latest Fundamentals
                        </h3>
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-emerald-500/30 transition-all cursor-pointer">
                                <div className="flex justify-between items-start mb-3">
                                    <span className="text-[10px] font-bold text-emerald-500 px-2 py-0.5 bg-emerald-500/10 rounded-full uppercase">Macro News</span>
                                    <span className="text-[10px] text-slate-500 font-mono">12m ago</span>
                                </div>
                                <h4 className="text-white font-bold text-base mb-2">Fed Minutes Show Hawkish Tilt Amid Stubborn Inflation Data</h4>
                                <p className="text-slate-400 text-sm leading-relaxed mb-4">
                                    Markets react as the latest FOMC minutes suggest interest rates may remain elevated for longer than previously anticipated...
                                </p>
                                <div className="flex items-center gap-4 border-t border-slate-800 pt-4">
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                        <TrendingUp size={14} className="text-rose-500" />
                                        <span>Impact: Medium-High</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                        <ShieldCheck size={14} className="text-emerald-500" />
                                        <span>Verified</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-6">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Zap size={16} /> Sentiment Matrix
                        </h3>
                        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl">
                             <div className="flex items-center justify-between mb-8">
                                <div className="text-center flex-1">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">Fear & Greed</p>
                                    <span className="text-3xl font-bold text-emerald-500">74</span>
                                    <p className="text-xs text-emerald-500/70 mt-1 font-bold">Greed</p>
                                </div>
                                <div className="w-[1px] h-12 bg-slate-800"></div>
                                <div className="text-center flex-1">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">Social Hype</p>
                                    <span className="text-3xl font-bold text-purple-500">Extreme</span>
                                    <p className="text-xs text-purple-500/70 mt-1 font-bold">Overheated</p>
                                </div>
                             </div>

                             <div className="space-y-6">
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-xs font-bold text-slate-300">Twitter (X) Sentiment</span>
                                        <span className="text-xs font-mono text-emerald-500">Positive (82%)</span>
                                    </div>
                                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                                        <div className="bg-emerald-500 h-full w-[82%] shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-xs font-bold text-slate-300">Reddit Discussion Volume</span>
                                        <span className="text-xs font-mono text-purple-500">High (+240%)</span>
                                    </div>
                                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                                        <div className="bg-purple-500 h-full w-[95%] shadow-[0_0_8px_rgba(168,85,247,0.5)]"></div>
                                    </div>
                                </div>
                             </div>

                             <div className="mt-8 p-4 bg-slate-950 rounded-xl border border-slate-800">
                                <h5 className="text-[10px] font-bold text-slate-500 uppercase mb-3 tracking-widest">Gemini Summary</h5>
                                <p className="text-sm text-slate-300 leading-relaxed italic">
                                    "Social metrics suggest a decoupling from macro negativity. Community focus is heavily on L2 scaling and recent ETF inflows. Potential local top warning based on 'extreme' hype levels."
                                </p>
                             </div>
                        </div>
                    </div>
                </div>
             </div>
          )}

          {activeTab === 'settings' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
              <SectionHeader title="System Configuration" description="Customize risk management, exchange API keys, and notification preferences." />
              
              <div className="space-y-8">
                {/* Risk Management Section */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
                   <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <ShieldCheck size={20} className="text-emerald-500" />
                      Risk Management
                   </h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <label className="block">
                          <span className="text-sm font-bold text-slate-400">Stake Amount (USD)</span>
                          <input 
                            type="number" 
                            className="mt-2 block w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-emerald-500 focus:border-emerald-500"
                            value={settings.stakeAmount}
                            onChange={(e) => setSettings({...settings, stakeAmount: parseInt(e.target.value)})}
                          />
                          <p className="text-[10px] text-slate-500 mt-1">Amount allocated to each individual trade.</p>
                        </label>
                        <label className="block">
                          <span className="text-sm font-bold text-slate-400">Max Open Trades</span>
                          <input 
                            type="number" 
                            className="mt-2 block w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-emerald-500 focus:border-emerald-500"
                            value={settings.maxOpenTrades}
                            onChange={(e) => setSettings({...settings, maxOpenTrades: parseInt(e.target.value)})}
                          />
                        </label>
                      </div>
                      <div className="space-y-4">
                        <label className="block">
                          <span className="text-sm font-bold text-slate-400">Stop Loss (%)</span>
                          <div className="flex items-center gap-3">
                            <input 
                                type="range" min="0.5" max="10" step="0.5"
                                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                value={settings.stopLoss}
                                onChange={(e) => setSettings({...settings, stopLoss: parseFloat(e.target.value)})}
                            />
                            <span className="text-emerald-400 font-mono font-bold text-sm w-12">{settings.stopLoss}%</span>
                          </div>
                        </label>
                        <label className="block">
                          <span className="text-sm font-bold text-slate-400">Take Profit (%)</span>
                          <div className="flex items-center gap-3">
                            <input 
                                type="range" min="1" max="50" step="0.5"
                                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                value={settings.takeProfit}
                                onChange={(e) => setSettings({...settings, takeProfit: parseFloat(e.target.value)})}
                            />
                            <span className="text-emerald-400 font-mono font-bold text-sm w-12">{settings.takeProfit}%</span>
                          </div>
                        </label>
                      </div>
                   </div>
                </div>

                {/* Exchange Connectivity */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
                   <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Settings size={20} className="text-blue-500" />
                      Exchange API
                   </h3>
                   <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <label className="block">
                            <span className="text-sm font-bold text-slate-400">Exchange Platform</span>
                            <select 
                                className="mt-2 block w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-emerald-500"
                                value={settings.exchange}
                                onChange={(e) => setSettings({...settings, exchange: e.target.value as any})}
                            >
                                <option value="GATE_IO">Gate.io</option>
                                <option value="MEXC">MEXC Global</option>
                            </select>
                        </label>
                        <label className="block">
                            <span className="text-sm font-bold text-slate-400">Trading Mode</span>
                            <div className="mt-2 flex bg-slate-950 p-1 border border-slate-800 rounded-xl">
                                <button 
                                    onClick={() => setSettings({...settings, tradingMode: TradingMode.DRY_RUN})}
                                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${settings.tradingMode === TradingMode.DRY_RUN ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                                >
                                    Paper Trading
                                </button>
                                <button 
                                    onClick={() => setSettings({...settings, tradingMode: TradingMode.LIVE})}
                                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${settings.tradingMode === TradingMode.LIVE ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                                >
                                    Live Markets
                                </button>
                            </div>
                        </label>
                      </div>

                      <div className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-xl">
                        <div className="flex gap-3">
                            <div className="mt-1"><ShieldCheck size={16} className="text-rose-400" /></div>
                            <div>
                                <h4 className="text-sm font-bold text-rose-400">Security Warning</h4>
                                <p className="text-xs text-slate-500 mt-1">Never share your secret key. Sentinel Pro stores keys in encrypted browser memory for the current session only. Use a dedicated API key with "Withdrawal" permissions DISABLED.</p>
                            </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="block">
                          <span className="text-sm font-bold text-slate-400">API Key</span>
                          <input type="text" placeholder="************************" className="mt-2 block w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white" />
                        </label>
                        <label className="block">
                          <span className="text-sm font-bold text-slate-400">Secret Key</span>
                          <input type="password" placeholder="************************" className="mt-2 block w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white" />
                        </label>
                      </div>

                      <button className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-900/20">
                         Verify Connection & Save
                      </button>
                   </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
