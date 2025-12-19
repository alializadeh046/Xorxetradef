
export enum BotStatus {
  RUNNING = 'RUNNING',
  STOPPED = 'STOPPED',
  INITIALIZING = 'INITIALIZING',
  ERROR = 'ERROR'
}

export enum TradingMode {
  DRY_RUN = 'DRY_RUN',
  LIVE = 'LIVE'
}

export interface Trade {
  id: string;
  pair: string;
  type: 'BUY' | 'SELL';
  entryPrice: number;
  currentPrice: number;
  amount: number;
  timestamp: number;
  pnl: number;
  pnlPercent: number;
  status: 'OPEN' | 'CLOSED';
}

export interface Signal {
  timestamp: number;
  pair: string;
  type: 'BUY' | 'SELL' | 'NEUTRAL';
  score: number; // 0-100
  analysis: {
    technical: string;
    fundamental: string;
    sentiment: string;
  };
}

export interface MarketStats {
  pair: string;
  price: number;
  change24h: number;
  volume: number;
  high24h: number;
  low24h: number;
}

export interface BotSettings {
  exchange: 'GATE_IO' | 'MEXC';
  stakeAmount: number;
  maxOpenTrades: number;
  stopLoss: number;
  takeProfit: number;
  tradingMode: TradingMode;
  riskTolerance: 'LOW' | 'MEDIUM' | 'HIGH';
}
