import React from 'react';
import { ScanLine, ChevronRight, Zap, ShieldCheck, Sparkles } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-slate-900 to-slate-800 text-white flex flex-col items-center justify-between p-6 animate-fade-in">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center w-full max-w-md relative z-10">
        
        {/* Logo Animation */}
        <div className="relative mb-12">
           <div className="absolute inset-0 bg-emerald-500 blur-2xl opacity-20 animate-pulse"></div>
           <div className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-[2rem] flex items-center justify-center border border-white/10 shadow-2xl">
              <ScanLine className="w-12 h-12 text-emerald-400" />
           </div>
           <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-emerald-400 to-teal-400 p-2 rounded-xl shadow-lg animate-bounce delay-700">
             <Sparkles className="w-5 h-5 text-white" />
           </div>
        </div>

        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 leading-tight">
          NutriScan <span className="text-emerald-400">AI</span>
        </h1>
        <p className="text-slate-400 text-lg font-medium mb-12 leading-relaxed">
          Ваш персональный ИИ-диетолог и фитнес-тренер в одном приложении.
        </p>

        {/* Features List */}
        <div className="w-full space-y-4 mb-8 text-left">
          <div className="flex items-center p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors backdrop-blur-sm">
            <div className="p-3 bg-emerald-500/20 rounded-xl mr-4">
              <Zap className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-white">Мгновенный анализ</h3>
              <p className="text-sm text-slate-400">Калории и БЖУ по одному фото</p>
            </div>
          </div>

          <div className="flex items-center p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors backdrop-blur-sm">
            <div className="p-3 bg-indigo-500/20 rounded-xl mr-4">
              <ShieldCheck className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold text-white">Оценка формы</h3>
              <p className="text-sm text-slate-400">Анализ телосложения и советы</p>
            </div>
          </div>
        </div>
      </div>

      {/* Button */}
      <button 
        onClick={onComplete}
        className="w-full max-w-md bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white text-lg font-bold py-4 rounded-2xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-95 relative z-10"
      >
        <span>Начать использование</span>
        <ChevronRight className="w-5 h-5" />
      </button>

      <p className="text-xs text-slate-500 mt-6 relative z-10">
        Версия 2.0 • Premium Edition
      </p>
    </div>
  );
};