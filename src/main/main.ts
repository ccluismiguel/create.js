import { app, BrowserWindow } from 'electron';
import path from 'path';
import fs from 'fs';
import { executeBacktest, parseCSV } from './backtester/engine';
import generateMQL5 from './codegenerator/mql5_generator';
import { Strategy } from '../shared/types';
import { runGA } from './geneticalgorithm/ga_engine';
import { runOptimization } from './optimizer/optimizer_engine';

// This is a global variable injected by Webpack
declare const MAIN_WINDOW_WEBPACK_ENTRY: string;
declare const MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY: string;

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

const createWindow = async (): Promise<void> => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    height: 800,
    width: 1400,
    webPreferences: {
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
    },
  });

  // and load the index.html of the app.
  mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);

  // Open the DevTools.
  mainWindow.webContents.openDevTools();

  // --- Run the full application logic once the renderer is ready ---
  mainWindow.webContents.on('did-finish-load', async () => {
    try {
      // 1. Discover a promising strategy structure
      const discoveredStrategy = await runGA(10, 20); // Small run for PoC

      // 2. Optimize the parameters of the discovered strategy
      const optimizedStrategy = await runOptimization(discoveredStrategy, 10, 20); // Small run for PoC

      // 3. Validate the final, optimized strategy
      const bars = parseCSV('database/EURUSD_H1.csv');
      const finalBacktestResult = executeBacktest(optimizedStrategy, bars);
      console.log("Sending final backtest results to renderer:", finalBacktestResult);
      mainWindow.webContents.send('backtest-result', finalBacktestResult);

      // 4. Generate the MQL5 code for the final strategy
      console.log("--- Generating MQL5 Code for Final Optimized Strategy ---");
      const mql5Code = generateMQL5(optimizedStrategy, './mql5_templates/ea_template.mq5');
      const outputPath = path.join(app.getAppPath(), 'output', `${optimizedStrategy.name.replace(/\s+/g, '_')}_EA.mq5`);
      fs.writeFileSync(outputPath, mql5Code);
      console.log(`MQL5 code for final strategy generated at: ${outputPath}`);

    } catch (error) {
      console.error("An error occurred during the main process run:", error);
    }
  });
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on('ready', createWindow);

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
