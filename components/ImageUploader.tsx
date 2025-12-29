import React, { useRef } from 'react';
import { Camera, Image as ImageIcon, Scan, Sparkles, Dumbbell } from 'lucide-react';
import { AnalysisMode } from '../types';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  mode: AnalysisMode;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, mode }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const triggerGallery = () => {
    if (fileInputRef.current) {
        fileInputRef.current.removeAttribute('capture');
        fileInputRef.current.click();
    }
  };

  const triggerCamera = () => {
    if (fileInputRef.current) {
        fileInputRef.current.setAttribute('capture', 'environment');
        fileInputRef.current.click();
    }
  };

  const isFood = mode === 'FOOD';

  return (
    <div className="flex flex-col items-center justify-center py-6 animate-fade-in px-4">
      {/* Hero Section */}
      <div className="text-center space-y-6 max-w-lg mx-auto mb-10">
        <div className="relative inline-flex items-center justify-center">
            <div className={`absolute inset-0 blur-3xl opacity-30 rounded-full animate-pulse ${isFood ? 'bg-emerald-300' : 'bg-indigo-300'}`}></div>
            <div className={`relative bg-white p-8 rounded-[2rem] shadow-xl border transition-colors duration-500 ${isFood ? 'shadow-emerald-100 border-emerald-50' : 'shadow-indigo-100 border-indigo-50'}`}>
                {isFood ? (
                    <Scan className="w-16 h-16 text-emerald-500 transition-all duration-500" />
                ) : (
                    <Dumbbell className="w-16 h-16 text-indigo-500 transition-all duration-500" />
                )}
            </div>
            <div className={`absolute -top-3 -right-3 text-white p-2 rounded-xl shadow-lg transform rotate-12 ${isFood ? 'bg-teal-500' : 'bg-purple-500'}`}>
                <Sparkles className="w-5 h-5" />
            </div>
        </div>
        
        <div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight mb-3 leading-tight transition-all">
            {isFood ? 'NutriScan' : 'BodyScan'} <span className={isFood ? 'text-emerald-500' : 'text-indigo-500'}>AI</span>
            </h1>
            <p className="text-slate-500 text-lg font-medium leading-relaxed min-h-[3rem]">
                {isFood ? (
                    <>Загрузи фото еды — узнай<br/><span className="text-emerald-600/80">Калории • БЖУ • Ингредиенты</span></>
                ) : (
                    <>Загрузи фото фигуры — узнай<br/><span className="text-indigo-600/80">Тип тела • Жир • Рекомендации</span></>
                )}
            </p>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* Buttons */}
      <div className="w-full max-w-sm space-y-4 relative z-10">
        <button
          onClick={triggerCamera}
          className="group w-full flex items-center justify-between bg-slate-900 hover:bg-slate-800 text-white p-1 pl-6 pr-2 rounded-2xl shadow-xl shadow-slate-300/50 transition-all duration-300 transform hover:scale-[1.02]"
        >
          <span className="text-lg font-bold">Сделать фото</span>
          <div className="bg-white/10 p-3 rounded-xl group-hover:bg-white/20 transition-colors">
            <Camera className="w-6 h-6" />
          </div>
        </button>

        <button
          onClick={triggerGallery}
          className={`group w-full flex items-center justify-between bg-white text-slate-700 p-1 pl-6 pr-2 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 transform hover:scale-[1.02] ${isFood ? 'hover:border-emerald-200' : 'hover:border-indigo-200'}`}
        >
          <span className="text-lg font-bold">Из галереи</span>
           <div className={`bg-slate-100 p-3 rounded-xl transition-colors ${isFood ? 'group-hover:bg-emerald-100 group-hover:text-emerald-600' : 'group-hover:bg-indigo-100 group-hover:text-indigo-600'}`}>
            <ImageIcon className="w-6 h-6" />
          </div>
        </button>
      </div>
      
      {/* Stats */}
      <div className="mt-12 grid grid-cols-3 gap-4 w-full max-w-md opacity-80">
        <div className="glass-card p-3 rounded-2xl text-center">
            <div className="text-xs font-bold text-slate-400 mb-1">Точность</div>
            <div className={`text-lg font-black ${isFood ? 'text-emerald-600' : 'text-indigo-600'}`}>98%</div>
        </div>
         <div className="glass-card p-3 rounded-2xl text-center">
            <div className="text-xs font-bold text-slate-400 mb-1">Скорость</div>
            <div className={`text-lg font-black ${isFood ? 'text-emerald-600' : 'text-indigo-600'}`}>2с</div>
        </div>
         <div className="glass-card p-3 rounded-2xl text-center">
            <div className="text-xs font-bold text-slate-400 mb-1">AI Модель</div>
            <div className={`text-lg font-black ${isFood ? 'text-emerald-600' : 'text-indigo-600'}`}>Pro</div>
        </div>
      </div>
    </div>
  );
};
