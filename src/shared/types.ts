export interface OHLCBar {
  datetime: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export enum TradeDirection {
  LONG = 'LONG',
  SHORT = 'SHORT',
}

export interface Trade {
  id: number;
  direction: TradeDirection;
  entryTime: Date;
  entryPrice: number;
  exitTime?: Date;
  exitPrice?: number;
  profit?: number;
  stopLoss?: number;
  takeProfit?: number;
}

export interface BacktestResult {
  netProfit: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  maxDrawdown: number;
  trades: Trade[];
}

// --- Strategy Definition ---

export interface IndicatorParameter {
  name: string;
  value: number | string;
}

export interface Indicator {
  id: string; // e.g., "sma_fast"
  name: 'SMA'; // The type of indicator
  parameters: IndicatorParameter[];
}

export interface Rule {
  left: string; // e.g., "indicator.sma_fast"
  op: '>' | '<' | '=';
  right: string; // e.g., "indicator.sma_long"
}

export interface Strategy {
  id: string;
  name: string;
  indicators: Indicator[];
  entryRules: Rule[];
  exitRules: Rule[];
}
