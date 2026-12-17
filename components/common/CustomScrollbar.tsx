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
      <div className="custom-scrollbar">
        {children}
      </div>
    </div>
  );
};
