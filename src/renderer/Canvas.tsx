import React from 'react';
import { useDrop } from 'react-dnd';
import { ItemTypes } from './Toolbox';
import { Strategy, Indicator } from '../shared/types';

interface CanvasProps {
  strategy: Strategy;
  onDropIndicator: (name: string) => void;
}

interface DropItem {
  type: string;
  name: string;
}

const Canvas: React.FC<CanvasProps> = ({ strategy, onDropIndicator }) => {
  const [{ canDrop, isOver }, drop] = useDrop(() => ({
    accept: ItemTypes.INDICATOR,
    drop: (item: DropItem) => onDropIndicator(item.name),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }));

  const isActive = canDrop && isOver;
  let backgroundColor = '#f9f9f9';
  if (isActive) {
    backgroundColor = '#e0ffe0';
  } else if (canDrop) {
    backgroundColor = '#f0f0f0';
  }

  const style: React.CSSProperties = {
    border: '2px dashed #ccc',
    padding: '20px',
    minHeight: '400px',
    backgroundColor,
    transition: 'background-color 0.2s',
  };

  return (
    <div ref={drop} style={style}>
      {isActive ? 'Release to drop' : 'Drag an item here'}
      <hr />
      {strategy.indicators.map((indicator: Indicator, index: number) => (
        <div key={index} style={{ border: '1px solid gray', padding: '8px', margin: '4px' }}>
          <strong>{indicator.name}</strong> (Period: {indicator.parameters.find(p => p.name === 'period')?.value})
        </div>
      ))}
    </div>
  );
};

export default Canvas;
