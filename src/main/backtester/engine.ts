import fs from 'fs';
import path from 'path';
import { OHLCBar, Trade, TradeDirection, BacktestResult, Strategy } from '../../shared/types';

// --- Data Loading ---
export function parseCSV(filePath: string): OHLCBar[] {
  const csvPath = path.resolve(__dirname, '../../..', filePath);
  const fileContent = fs.readFileSync(csvPath, { encoding: 'utf-8' });
  const rows = fileContent.trim().split('\n').slice(1); // Skip header

  return rows.map(row => {
    const [datetime, open, high, low, close, volume] = row.split(',');
    return {
      datetime: new Date(datetime),
      open: parseFloat(open),
      high: parseFloat(high),
      low: parseFloat(low),
      close: parseFloat(close),
      volume: volume ? parseInt(volume, 10) : undefined,
    };
  });
}

// --- Technical Analysis ---
function calculateSMA(data: number[], period: number): number | null {
  if (data.length < period) {
    return null;
  }
  const sum = data.slice(-period).reduce((acc, val) => acc + val, 0);
  return sum / period;
}

// --- Backtesting Engine ---
export function executeBacktest(strategy: Strategy, bars: OHLCBar[]): BacktestResult {
  const trades: Trade[] = [];
  let openTrade: Trade | null = null;
  let tradeIdCounter = 1;

  const fastIndicator = strategy.indicators.find(i => i.id === 'sma_fast');
  const longIndicator = strategy.indicators.find(i => i.id === 'sma_long');

  if (!fastIndicator || !longIndicator) {
    throw new Error('Strategy does not conform to the expected SMA crossover structure.');
  }

  const shortSmaPeriod = fastIndicator.parameters.find(p => p.name === 'period')?.value as number;
  const longSmaPeriod = longIndicator.parameters.find(p => p.name === 'period')?.value as number;

  const entryRule = strategy.entryRules[0];
  const exitRule = strategy.exitRules[0];

  for (let i = longSmaPeriod; i < bars.length; i++) {
    const currentBar = bars[i];
    const priceData = bars.slice(0, i + 1).map(b => b.close);

    const shortSma = calculateSMA(priceData, shortSmaPeriod);
    const longSma = calculateSMA(priceData, longSmaPeriod);

    if (!shortSma || !longSma) {
      continue;
    }

    const isEntrySignal = entryRule.op === '>' ? shortSma > longSma : shortSma < longSma;
    const isExitSignal = exitRule.op === '>' ? shortSma > longSma : shortSma < longSma;

    if (isEntrySignal && !openTrade) {
      openTrade = {
        id: tradeIdCounter++,
        direction: TradeDirection.LONG,
        entryTime: currentBar.datetime,
        entryPrice: currentBar.close,
      };
    }
    else if (isExitSignal && openTrade && openTrade.direction === TradeDirection.LONG) {
      openTrade.exitTime = currentBar.datetime;
      openTrade.exitPrice = currentBar.close;
      openTrade.profit = openTrade.exitPrice - openTrade.entryPrice;
      trades.push(openTrade);
      openTrade = null;
    }
  }

  // --- Metrics Calculation (Simplified) ---
  const netProfit = trades.reduce((sum, trade) => sum + (trade.profit || 0), 0);
  const winningTrades = trades.filter(t => t.profit && t.profit > 0).length;
  const losingTrades = trades.filter(t => t.profit && t.profit <= 0).length;

  return {
    netProfit: parseFloat(netProfit.toFixed(2)),
    totalTrades: trades.length,
    winningTrades,
    losingTrades,
    winRate: trades.length > 0 ? parseFloat(((winningTrades / trades.length) * 100).toFixed(2)) : 0,
    maxDrawdown: 0, // Placeholder for now
    trades,
  };
}

/**
 * Runs a default, hard-coded backtest for initial application verification.
 * @returns The results of the backtest.
 */
export function runDefaultBacktest(): BacktestResult {
    const defaultStrategy: Strategy = {
        id: 'SMA_Crossover_Default',
        name: 'Default SMA Crossover',
        indicators: [
          { id: 'sma_fast', name: 'SMA', parameters: [{ name: 'period', value: 10 }] },
          { id: 'sma_long', name: 'SMA', parameters: [{ name: 'period', value: 20 }] },
        ],
        entryRules: [{ left: 'indicator.sma_fast', op: '>', right: 'indicator.sma_long' }],
        exitRules: [{ left: 'indicator.sma_fast', op: '<', right: 'indicator.sma_long' }],
      };
    const bars = parseCSV('database/EURUSD_H1.csv');
    return executeBacktest(defaultStrategy, bars);
}
