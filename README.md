# EA Factory - Automated Strategy Builder

EA Factory is a desktop application inspired by StrategyQuant for automatically discovering, backtesting, optimizing, and generating Expert Advisors (EAs) for MetaTrader 5 (MT5).

This application is built as a proof-of-concept to demonstrate a full end-to-end workflow, from strategy discovery using genetic algorithms to final MQL5 code generation.

## Features

- **Automatic Strategy Discovery:** Uses a genetic algorithm to evolve trading strategies based on a predefined set of indicators and rules.
- **Parameter Optimization:** Employs a second genetic algorithm to optimize the parameters of a discovered strategy structure.
- **Backtesting Engine:** A simple, vector-based backtester that evaluates strategy performance against historical data.
- **MQL5 Code Generation:** Translates a strategy's logic into a complete, ready-to-use `.mq5` file.
- **Visual Builder (Proof-of-Concept):** A drag-and-drop interface for visually constructing strategies.
- **Desktop Application:** Built with Electron and React, running in a single, self-contained desktop window.

## Architecture & Tech Stack

- **Framework:** [Electron](https://www.electronjs.org/) (with Electron Forge)
- **Frontend:** [React](https://reactjs.org/) with [TypeScript](https://www.typescriptlang.org/)
  - **Drag & Drop:** `react-dnd`
- **Backend (Main Process):** [Node.js](https://nodejs.org/) with TypeScript
- **Database:** [SQLite](https://www.sqlite.org/index.html) for storing strategies and results (not fully implemented in this PoC).
- **Bundler:** [Webpack](https://webpack.js.org/)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/en/download/) (LTS version recommended)
- `npm` (comes with Node.js)

### Installation

1.  Clone the repository.
2.  Install the dependencies:
    ```bash
    npm install
    ```

### Running in Development Mode

To run the application with live reloading and access to developer tools:

```bash
npm start
```

This will launch the Electron application. The terminal where you ran the command will display logs from the backend processes, including backtest results and genetic algorithm progress.

### Packaging for Distribution

To package the application into a distributable installer (e.g., for Windows):

```bash
npm run package
```

The packaged application will be located in the `out` directory.

## Project Structure

- `src/`: Contains all the source code.
  - `main/`: Backend code for the Electron main process.
    - `backtester/`: The strategy backtesting engine.
    - `codegenerator/`: The MQL5 code generator.
    - `geneticalgorithm/`: The strategy discovery engine.
    - `optimizer/`: The parameter optimization engine.
    - `main.ts`: The main entry point for the Electron application.
    - `preload.ts`: The Electron preload script for secure IPC.
  - `renderer/`: Frontend code (React components).
    - `App.tsx`: The root React component containing the main layout.
    - `Canvas.tsx`: The drop-target canvas for the visual builder.
    - `Toolbox.tsx`: The toolbox with draggable strategy components.
    - `renderer.tsx`: The entry point for the React application.
  - `shared/`: TypeScript types and interfaces shared between the main and renderer processes.
- `database/`: Contains data files, such as the sample `EURUSD_H1.csv`.
- `mql5_templates/`: Contains the template `.mq5` file for the code generator.
- `output/`: The default directory where generated EA files are saved.
- `forge.config.js`: Configuration for Electron Forge.
- `webpack.*.js`: Webpack configuration files for bundling the application.
