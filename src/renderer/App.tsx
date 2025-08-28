import React, { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Strategy, Indicator } from '../shared/types';
import Toolbox from './Toolbox';
import Canvas from './Canvas';

const initialStrategy: Strategy = {
  id: 'visual_strategy_1',
  name: 'My Visual Strategy',
  indicators: [],
  entryRules: [],
  exitRules: [],
};

const App: React.FC = () => {
  const [strategy, setStrategy] = useState<Strategy>(initialStrategy);

  const handleDropIndicator = (indicatorName: string) => {
    if (indicatorName === 'SMA') {
      const newIndicator: Indicator = {
        id: `sma_${strategy.indicators.length + 1}`,
        name: 'SMA',
        parameters: [{ name: 'period', value: 20 }], // Default period
      };
      setStrategy(prevStrategy => ({
        ...prevStrategy,
        indicators: [...prevStrategy.indicators, newIndicator],
      }));
    }
  };

  const appStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '250px 1fr 350px',
    gap: '20px',
    padding: '20px',
    fontFamily: 'sans-serif',
  };

  const columnStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    height: 'calc(100vh - 40px)', // Full height minus padding
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div style={appStyle}>
        <div style={columnStyle}>
          <h2>Toolbox</h2>
          <Toolbox />
        </div>
        <div style={columnStyle}>
          <h2>Canvas</h2>
          <Canvas strategy={strategy} onDropIndicator={handleDropIndicator} />
        </div>
        <div style={columnStyle}>
          <h2>Strategy Inspector</h2>
          <pre style={{ background: '#f4f4f4', border: '1px solid #ddd', padding: '10px', flexGrow: 1, overflow: 'auto' }}>
            {JSON.stringify(strategy, null, 2)}
          </pre>
        </div>
      </div>
    </DndProvider>
  );
};

export default App;
