import { BacktestResult } from '../shared/types';

declare global {
  interface Window {
    electronAPI: {
      onBacktestResult: (callback: (result: BacktestResult) => void) => void;
    };
  }
}

export {};
