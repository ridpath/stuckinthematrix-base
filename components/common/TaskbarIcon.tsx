import React from 'react';
import { WindowID } from '../../src/contexts/WindowManagerContext';

interface TaskbarIconProps {
  id: WindowID;
  title: string;
  onClick: () => void;
  miniVisualization?: React.ReactNode;
}

export const TaskbarIcon: React.FC<TaskbarIconProps> = ({
  title,
  onClick,
  miniVisualization,
}) => {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center px-3 py-2 bg-green-950 border border-green-500 hover:bg-green-900 hover:shadow-[0_0_10px_rgba(0,255,65,0.5)] transition-all group relative"
      title={`Restore ${title}`}
    >
      <div className="text-green-400 font-mono text-xs mb-1 truncate max-w-[120px]">
        {title}
      </div>
      {miniVisualization && (
        <div className="w-full h-6 flex items-center justify-center">
          {miniVisualization}
        </div>
      )}
      <div className="absolute inset-0 border-2 border-transparent group-hover:border-green-400 pointer-events-none"></div>
    </button>
  );
};
