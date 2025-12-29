import React, { useRef } from 'react';
import { AnalysisMode } from '../types';
import { Utensils, User } from 'lucide-react';

interface ModeSelectorProps {
  mode: AnalysisMode;
  onChange: (mode: AnalysisMode) => void;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({ mode, onChange }) => {
  // Add touch handling for swipe interactions on the toggle itself
  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;

    // Swipe threshold (30px)
    if (Math.abs(diff) > 30) {
      if (diff > 0 && mode === 'FOOD') {
        // Swiped Left -> Go to BODY
        onChange('BODY');
      } else if (diff < 0 && mode === 'BODY') {
        // Swiped Right -> Go to FOOD
        onChange('FOOD');
      }
    }
    touchStartX.current = null;
  };

  return (
    <div 
      className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 w-full max-w-xs mx-auto mb-8 relative touch-pan-y select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Active Tab Background Animation with Spring Effect */}
      <div 
        className={`absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] bg-slate-900 rounded-xl shadow-md z-0
          transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]
          ${mode === 'BODY' ? 'translate-x-full' : 'translate-x-0'}
        `}
      ></div>

      <button
        onClick={() => onChange('FOOD')}
        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-colors relative z-10 duration-300 ${
          mode === 'FOOD' ? 'text-white' : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        <Utensils className="w-4 h-4" />
        <span>Питание</span>
      </button>

      <button
        onClick={() => onChange('BODY')}
        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-colors relative z-10 duration-300 ${
          mode === 'BODY' ? 'text-white' : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        <User className="w-4 h-4" />
        <span>Форма</span>
      </button>
    </div>
  );
};