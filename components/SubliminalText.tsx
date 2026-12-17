
import React, { useState, useEffect } from 'react';

interface SubliminalTextProps {
  text: string;
  altText: string;
  glitchProb?: number;
  className?: string;
}

const SubliminalText: React.FC<SubliminalTextProps> = ({ text, altText, glitchProb = 0.98, className = "" }) => {
    const [display, setDisplay] = useState(text);
    
    useEffect(() => {
        const interval = setInterval(() => {
            if (Math.random() > glitchProb) {
                setDisplay(altText);
                // Quick flicker duration
                setTimeout(() => setDisplay(text), 100 + Math.random() * 100);
            }
        }, 2000);
        return () => clearInterval(interval);
    }, [text, altText, glitchProb]);
    
    return <span className={className}>{display}</span>;
}

export default SubliminalText;
