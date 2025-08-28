import React from 'react';
import { useDrag } from 'react-dnd';

export const ItemTypes = {
  INDICATOR: 'indicator',
};

interface DraggableIndicatorProps {
  name: string;
}

const DraggableIndicator: React.FC<DraggableIndicatorProps> = ({ name }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.INDICATOR,
    item: { type: ItemTypes.INDICATOR, name },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  const style: React.CSSProperties = {
    border: '1px dashed gray',
    padding: '0.5rem 1rem',
    marginBottom: '0.5rem',
    backgroundColor: 'white',
    cursor: 'move',
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={drag} style={style}>
      {name}
    </div>
  );
};

const Toolbox: React.FC = () => {
  return (
    <div style={{ border: '1px solid #ccc', padding: '10px', height: '100%' }}>
      <p>Drag items to the canvas:</p>
      <DraggableIndicator name="SMA" />
    </div>
  );
};

export default Toolbox;
