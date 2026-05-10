import { useState, useEffect } from 'react';

/**
 * Custom hook that creates a "scrambled text" decoding effect.
 * Useful for terminal-like or high-tech UI reveals.
 * 
 * @param text The final text to be displayed.
 * @param duration Duration of the effect in milliseconds.
 */
export const useTextDecode = (text: string, duration: number = 800) => {
  const [displayText, setDisplayText] = useState('');
  const chars = '!<>-_\\/[]{}—=+*^?#________';

  useEffect(() => {
    if (!text) return;
    
    let frame = 0;
    const totalFrames = 30;
    const interval = duration / totalFrames;

    const timer = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      
      const scrambled = text.split('').map((char, i) => {
        if (char === ' ') return ' ';
        // If we've reached the point where this character should be revealed
        if (progress > (i / text.length)) return char;
        // Otherwise, show a random character
        return chars[Math.floor(Math.random() * chars.length)];
      }).join('');

      setDisplayText(scrambled);

      if (frame >= totalFrames) {
        setDisplayText(text);
        clearInterval(timer);
      }
    }, interval);

    return () => clearInterval(timer);
  }, [text, duration]);

  return displayText;
};
