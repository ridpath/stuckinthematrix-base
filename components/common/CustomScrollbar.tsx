import React from 'react';

interface CustomScrollbarProps {
  children: React.ReactNode;
  className?: string;
  maxHeight?: string;
}

export const CustomScrollbar: React.FC<CustomScrollbarProps> = ({ 
  children, 
  className = '', 
  maxHeight = '100%' 
}) => {
  return (
    <div 
      className={`overflow-y-auto ${className}`}
      style={{ 
        maxHeight,
        scrollbarWidth: 'thin',
        scrollbarColor: '#00ff41 #001100',
      }}
    >
      <style>
        {`
          .custom-scrollbar::-webkit-scrollbar {
            width: 8px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: #001100;
            border-radius: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #00ff41;
            border-radius: 4px;
            box-shadow: 0 0 6px #00ff41;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #00cc33;
            box-shadow: 0 0 10px #00ff41;
          }
        `}
      </style>
      <div className="custom-scrollbar">
        {children}
      </div>
    </div>
  );
};
