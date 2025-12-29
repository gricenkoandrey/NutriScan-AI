import React from 'react';
import { AnalysisResultData, FoodData, BodyData } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Utensils, Activity, Leaf, Droplet, Wheat, RotateCcw, Flame, Dumbbell, UserCheck, Ruler, Target, ThumbsUp, ThumbsDown } from 'lucide-react';

interface AnalysisResultProps {
  data: AnalysisResultData;
  imageSrc: string | null;
  onReset: () => void;
  feedback?: 'positive' | 'negative';
  onFeedback: (feedback: 'positive' | 'negative') => void;
}

const COLORS = ['#10B981', '#F59E0B', '#3B82F6'];

export const AnalysisResult: React.FC<AnalysisResultProps> = ({ data, imageSrc, onReset, feedback, onFeedback }) => {
  
  // --- FOOD RENDERER ---
  if (data.type === 'FOOD') {
    const food = data as FoodData;
    const chartData = [
        { name: 'Белки', value: food.macros.protein },
        { name: 'Жиры', value: food.macros.fat },
        { name: 'Углеводы', value: food.macros.carbs },
    ];

    return (
        <div className="w-full space-y-6 animate-slide-up pb-6">
        <div className="relative min-h-80 w-full rounded-[2.5rem] overflow-hidden shadow-2xl shadow-emerald-900/10 group flex flex-col justify-end">
            <div className="absolute inset-0">
                {imageSrc ? (
                <img src={imageSrc} alt="Food" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                ) : (
                <div className="w-full h-full bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center"><Utensils className="w-24 h-24 text-white/30" /></div>
                )}
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
            </div>
            
            <div className="relative p-8 w-full z-10">
                <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold text-white mb-3 border border-white/20 shadow-lg">Результат Анализа</span>
                {/* Fixed: Removed truncation, added break-words */}
                <h2 className="text-white text-3xl md:text-4xl font-bold tracking-tight leading-tight break-words drop-shadow-md">
                    {food.dishName}
                </h2>
            </div>
        </div>

        <div className="glass-card rounded-[2rem] p-8 shadow-xl shadow-emerald-50/50">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-1 space-y-2 text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-2 text-slate-500 font-medium uppercase tracking-wide text-sm">
                        <Flame className="w-5 h-5 text-orange-500" />Энергия
                    </div>
                    <div className="text-6xl font-black text-slate-800 tracking-tighter">{food.calories}<span className="text-xl text-slate-400 font-semibold ml-2">ккал</span></div>
                </div>
                <div className="h-48 w-48 relative">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                        <Pie data={chartData} innerRadius={55} outerRadius={75} paddingAngle={8} dataKey="value" stroke="none" cornerRadius={6}>
                            {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} itemStyle={{ color: '#334155', fontWeight: 600 }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none"><Activity className="w-8 h-8 text-slate-300" /></div>
                </div>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-8">
                {[{ l: 'Белки', v: food.macros.protein, i: Leaf, c: 'text-emerald-500', b: 'bg-emerald-50' }, { l: 'Жиры', v: food.macros.fat, i: Droplet, c: 'text-amber-500', b: 'bg-amber-50' }, { l: 'Углеводы', v: food.macros.carbs, i: Wheat, c: 'text-blue-500', b: 'bg-blue-50' }].map((m, i) => (
                    <div key={i} className={`flex flex-col items-center p-4 rounded-2xl ${m.b} transition-transform hover:scale-105`}>
                        <m.i className={`w-6 h-6 ${m.c} mb-2`}/><span className="text-2xl font-black text-slate-800">{m.v}г</span><span className="text-xs font-semibold text-slate-400 uppercase">{m.l}</span>
                    </div>
                ))}
            </div>
        </div>

        <div className="glass-card rounded-[2rem] p-8">
             <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-slate-100 rounded-xl"><Utensils className="text-slate-600 w-5 h-5" /></div>
                <h3 className="text-xl font-bold text-slate-800">Состав</h3>
            </div>
            <ul className="space-y-3">
                {food.ingredients.map((ing, idx) => (
                    <li key={idx} className="flex items-center text-slate-600 bg-white/50 p-3 rounded-xl border border-slate-50">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 mr-3 flex-shrink-0"></div><span className="font-medium">{ing}</span>
                    </li>
                ))}
            </ul>
        </div>
        
        <div className="glass-card rounded-[2rem] p-8 flex flex-col justify-between bg-gradient-to-br from-white to-emerald-50/30 relative overflow-hidden">
            <div className="relative z-10">
                <h3 className="text-xl font-bold text-slate-800 mb-4">Вердикт AI</h3>
                <p className="text-slate-600 leading-7 text-lg mb-6">{food.summary}</p>
                
                <div className="flex items-center gap-4 pt-4 border-t border-slate-200/50">
                    <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Оценить результат:</span>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => onFeedback('positive')}
                            className={`p-2 rounded-xl transition-all ${feedback === 'positive' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-white text-slate-400 hover:text-emerald-500 hover:bg-emerald-50'}`}
                        >
                            <ThumbsUp className="w-5 h-5" />
                        </button>
                        <button 
                            onClick={() => onFeedback('negative')}
                            className={`p-2 rounded-xl transition-all ${feedback === 'negative' ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' : 'bg-white text-slate-400 hover:text-red-500 hover:bg-red-50'}`}
                        >
                            <ThumbsDown className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
        <ResetButton onReset={onReset} />
        </div>
    );
  }

  // --- BODY RENDERER ---
  const body = data as BodyData;
  return (
    <div className="w-full space-y-6 animate-slide-up pb-6">
        <div className="relative min-h-80 w-full rounded-[2.5rem] overflow-hidden shadow-2xl shadow-indigo-900/10 group flex flex-col justify-end">
            <div className="absolute inset-0">
                {imageSrc ? (
                <img src={imageSrc} alt="Body" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                ) : (
                <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-700 flex items-center justify-center"><UserCheck className="w-24 h-24 text-white/30" /></div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
            </div>
            
            <div className="relative p-8 w-full z-10">
                <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold text-white mb-3 border border-white/20 shadow-lg">Анализ Формы</span>
                <h2 className="text-white text-3xl md:text-4xl font-bold tracking-tight leading-tight break-words drop-shadow-md">{body.bodyType}</h2>
            </div>
        </div>

        <div className="glass-card rounded-[2rem] p-8 shadow-xl shadow-indigo-50/50">
            <div className="grid grid-cols-2 gap-6">
                <div className="bg-indigo-50/50 p-6 rounded-3xl border border-indigo-100 text-center">
                    <Ruler className="w-8 h-8 text-indigo-500 mx-auto mb-3" />
                    <div className="text-sm font-bold text-slate-400 uppercase tracking-wide">Жировая прослойка</div>
                    <div className="text-2xl font-black text-slate-800 mt-1">{body.estimatedBodyFat}</div>
                </div>
                <div className="bg-purple-50/50 p-6 rounded-3xl border border-purple-100 text-center">
                    <Dumbbell className="w-8 h-8 text-purple-500 mx-auto mb-3" />
                    <div className="text-sm font-bold text-slate-400 uppercase tracking-wide">Мышечная масса</div>
                    <div className="text-2xl font-black text-slate-800 mt-1">{body.muscleMass}</div>
                </div>
            </div>
        </div>

        <div className="glass-card rounded-[2rem] p-8">
             <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-indigo-100 rounded-xl"><Target className="text-indigo-600 w-5 h-5" /></div>
                <h3 className="text-xl font-bold text-slate-800">Рекомендации</h3>
            </div>
            <ul className="space-y-4">
                {body.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start text-slate-700 bg-white/60 p-4 rounded-2xl border border-slate-100 shadow-sm">
                      <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs mr-4 flex-shrink-0">{idx + 1}</div>
                      <span className="font-medium leading-relaxed">{rec}</span>
                    </li>
                ))}
            </ul>
        </div>

        <div className="glass-card rounded-[2rem] p-8 bg-gradient-to-br from-white to-indigo-50/30 relative overflow-hidden">
             <div className="relative z-10">
                <h3 className="text-xl font-bold text-slate-800 mb-4">Заключение тренера</h3>
                <p className="text-slate-600 leading-7 text-lg mb-6">{body.summary}</p>

                <div className="flex items-center gap-4 pt-4 border-t border-slate-200/50">
                    <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Оценить результат:</span>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => onFeedback('positive')}
                            className={`p-2 rounded-xl transition-all ${feedback === 'positive' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' : 'bg-white text-slate-400 hover:text-indigo-500 hover:bg-indigo-50'}`}
                        >
                            <ThumbsUp className="w-5 h-5" />
                        </button>
                        <button 
                            onClick={() => onFeedback('negative')}
                            className={`p-2 rounded-xl transition-all ${feedback === 'negative' ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' : 'bg-white text-slate-400 hover:text-red-500 hover:bg-red-50'}`}
                        >
                            <ThumbsDown className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
        <ResetButton onReset={onReset} />
    </div>
  );
};

// Fixed: Changed from fixed position to static block element
const ResetButton = ({ onReset }: { onReset: () => void }) => (
    <div className="pt-4 pb-2">
        <button 
            onClick={onReset}
            className="w-full flex items-center justify-center space-x-3 bg-slate-900 hover:bg-black text-white px-8 py-5 rounded-2xl shadow-xl shadow-slate-900/20 transition-all duration-300 hover:scale-[1.02] active:scale-95 z-50"
        >
            <RotateCcw className="w-5 h-5" />
            <span className="font-bold text-lg">Сканировать еще</span>
        </button>
    </div>
);