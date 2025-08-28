import { contextBridge, ipcRenderer } from 'electron';
import { BacktestResult } from '../shared/types';

contextBridge.exposeInMainWorld('electronAPI', {
  onBacktestResult: (callback: (result: BacktestResult) => void) =>
    ipcRenderer.on('backtest-result', (_event, result: BacktestResult) => callback(result)),
});
