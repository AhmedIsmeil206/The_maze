import { useRef } from 'react';
import { useMazeGame } from './useMazeGame';

const MazeCanvas = () => {
  const sceneRef = useRef<HTMLDivElement>(null!);
  useMazeGame(sceneRef);

  return (
    <div 
      ref={sceneRef} 
      style={{ 
        width: '100%', 
        height: '100vh', 
        margin: 0, 
        padding: 0 
      }} 
    />
  );
};

export default MazeCanvas;
