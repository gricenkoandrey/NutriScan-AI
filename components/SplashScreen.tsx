import React, { useEffect, useState } from 'react';
import { ScanLine, Sparkles } from 'lucide-react';

export const SplashScreen: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simulate loading progress
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center overflow-hidden">
      {/* Background Ambient Effects */}
      <div className="absolute inset-0">
         <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] animate-pulse"></div>
         <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Logo Container */}
        <div className="relative mb-8 group">
           <div className="absolute inset-0 bg-emerald-500 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-1000"></div>
           <div className="w-28 h-28 bg-white/5 backdrop-blur-xl rounded-[2.5rem] flex items-center justify-center border border-white/10 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent animate-[shimmer_2s_infinite]"></div>
              <ScanLine className="w-14 h-14 text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]" />
           </div>
           
           {/* Satellite Icon */}
           <div className="absolute -top-4 -right-4 animate-bounce delay-300">
             <div className="bg-slate-800 p-2 rounded-xl border border-slate-700 shadow-lg">
                <Sparkles className="w-5 h-5 text-indigo-400" />
             </div>
           </div>
        </div>

        {/* Text */}
        <div className="text-center space-y-2 mb-16 animate-fade-in">
            <h1 className="text-5xl font-black text-white tracking-tight">
              NutriScan <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">AI</span>
            </h1>
            <p className="text-slate-500 font-medium tracking-wide text-sm uppercase">
              Интеллектуальный анализ тела и питания
            </p>
        </div>

        {/* Loading Bar */}
        <div className="w-64 space-y-2">
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300 ease-out shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                ></div>
            </div>
            <div className="flex justify-between text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                <span>Загрузка моделей...</span>
                <span>{Math.round(Math.min(progress, 100))}%</span>
            </div>
        </div>
      </div>

      <div className="absolute bottom-8 text-slate-700 text-xs font-semibold uppercase tracking-wider opacity-50">
        Powered by Gritsenko Andrey
      </div>
    </div>
  );
};