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
      className="flex flex-col items-center justify-center px-3 pt-1.5 pb-2 bg-[var(--cx-chassis)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_0_rgba(0,0,0,0.6)] hover:bg-[var(--cx-panel)] hover:border-[var(--cx-primary-dim)] active:translate-y-px focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--cx-primary)] transition-colors group relative"
      title={`Restore ${title}`}
    >
      <div className="text-[var(--cx-primary)] font-mono text-[11px] font-bold uppercase tracking-[0.14em] mb-1 truncate max-w-[120px]">
        {title}
      </div>
      {miniVisualization && (
        <div className="w-full h-6 flex items-center justify-center">
          {miniVisualization}
        </div>
      )}
      <div aria-hidden="true" className="absolute inset-0 border border-transparent group-hover:border-[var(--cx-primary)] pointer-events-none"></div>
      <div aria-hidden="true" className="absolute bottom-0 left-2 right-2 h-0.5 bg-[var(--cx-primary)] opacity-40 shadow-[0_0_4px_var(--cx-primary-glow)] group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity pointer-events-none"></div>
    </button>
  );
};
