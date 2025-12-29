import React from 'react';
import { ScanLine, Sparkles } from 'lucide-react';

interface LoadingStateProps {
    mode: 'FOOD' | 'BODY';
    customText?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ mode, customText }) => {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6 animate-fade-in">
      <div className="relative w-32 h-32 flex items-center justify-center">
        {/* Pulsing Rings */}
        <div className="absolute inset-0 border-4 border-emerald-100 rounded-full animate-ping opacity-75"></div>
        <div className="absolute inset-0 border-4 border-emerald-200 rounded-full animate-ping opacity-50 delay-150"></div>
        
        {/* Central Logo */}
        <div className="relative bg-white p-6 rounded-full shadow-xl shadow-emerald-200 z-10">
          <ScanLine className="w-12 h-12 text-emerald-600 animate-pulse" />
        </div>

        {/* Floating Sparkles */}
        <div className="absolute -top-2 -right-2 animate-bounce delay-700">
            <Sparkles className="w-6 h-6 text-teal-400 fill-teal-100" />
        </div>
      </div>

      <h2 className="mt-10 text-3xl font-extrabold text-slate-800 tracking-tight">
        NutriScan <span className="text-emerald-500">AI</span>
      </h2>
      
      <div className="mt-4 flex flex-col items-center space-y-2">
          <div className="h-1 w-24 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 w-1/2 animate-[shimmer_1s_infinite]"></div>
          </div>
          <p className="text-slate-500 font-medium text-sm uppercase tracking-wider">
            {customText ? customText : (mode === 'FOOD' ? 'Распознаем ингредиенты...' : 'Анализируем биометрику...')}
          </p>
      </div>
    </div>
  );
};