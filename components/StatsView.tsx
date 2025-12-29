import React, { useState, useMemo } from 'react';
import { HistoryItem, AnalysisMode, FoodData, BodyData } from '../types';
import { Calendar, ChevronLeft, ChevronRight, Flame, Droplet, Leaf, Wheat, Utensils, User, Trash2 } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ModeSelector } from './ModeSelector';

interface StatsViewProps {
  items: HistoryItem[];
  onClose: () => void;
  onClear: () => void;
}

export const StatsView: React.FC<StatsViewProps> = ({ items, onClose, onClear }) => {
  const [mode, setMode] = useState<AnalysisMode>('FOOD');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Helper to strip time from date for comparison
  const isSameDay = (d1: Date, d2: Date) => {
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  };

  const getDayLabel = (date: Date) => {
    if (isSameDay(date, new Date())) return 'Сегодня';
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (isSameDay(date, yesterday)) return 'Вчера';
    
    return new Intl.DateTimeFormat('ru-RU', { 
        weekday: 'short', 
        day: 'numeric', 
        month: 'short' 
    }).format(date);
  };

  const handlePrevDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    setSelectedDate(prev);
  };

  const handleNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    if (next <= new Date()) {
        setSelectedDate(next);
    }
  };

  // --- DATA AGGREGATION ---

  // 1. Weekly Data for Chart
  const weeklyData = useMemo(() => {
    const data = [];
    const today = new Date();
    
    // Last 7 days
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        
        // Find items for this specific day
        const dayItems = items.filter(item => 
            item.mode === mode && 
            isSameDay(new Date(item.timestamp), d)
        );

        let value = 0;
        if (mode === 'FOOD') {
            value = dayItems.reduce((acc, curr) => acc + (curr.data as FoodData).calories, 0);
        } else {
            // For Body, just count scans for now on graph
            value = dayItems.length;
        }

        data.push({
            date: d,
            label: new Intl.DateTimeFormat('ru-RU', { weekday: 'short' }).format(d),
            value: value,
            isSelected: isSameDay(d, selectedDate)
        });
    }
    return data;
  }, [items, mode, selectedDate]);

  // 2. Daily Summary for Selected Date
  const dailyStats = useMemo(() => {
      const dayItems = items.filter(item => 
        item.mode === mode && 
        isSameDay(new Date(item.timestamp), selectedDate)
      );

      if (mode === 'FOOD') {
          const totalCals = dayItems.reduce((acc, i) => acc + (i.data as FoodData).calories, 0);
          const totalProtein = dayItems.reduce((acc, i) => acc + (i.data as FoodData).macros.protein, 0);
          const totalFat = dayItems.reduce((acc, i) => acc + (i.data as FoodData).macros.fat, 0);
          const totalCarbs = dayItems.reduce((acc, i) => acc + (i.data as FoodData).macros.carbs, 0);
          
          return { items: dayItems, cals: totalCals, p: totalProtein, f: totalFat, c: totalCarbs };
      } else {
          // Body logic: return the last scan of the day
          const lastScan = dayItems.length > 0 ? dayItems[0] : null;
          return { items: dayItems, lastScan: lastScan };
      }
  }, [items, selectedDate, mode]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 text-white text-xs p-2 rounded-lg shadow-xl border border-slate-700">
          <p className="font-bold mb-1">{label}</p>
          <p className="text-emerald-400">{payload[0].value} {mode === 'FOOD' ? 'ккал' : 'скан.'}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="animate-fade-in pb-20">
      <div className="flex items-center justify-between mb-6">
        <div>
            <h2 className="text-3xl font-extrabold text-slate-900">Статистика</h2>
            <p className="text-slate-500 font-medium">Твой прогресс</p>
        </div>
        <div className="flex items-center gap-2">
            {items.length > 0 && (
            <button 
                onClick={onClear}
                className="p-3 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-colors border border-red-100"
                title="Очистить всю историю"
            >
                <Trash2 className="w-5 h-5" />
            </button>
            )}
            <div className="bg-slate-100 p-3 rounded-xl">
                <Calendar className="w-5 h-5 text-slate-500" />
            </div>
        </div>
      </div>

      <ModeSelector mode={mode} onChange={setMode} />

      {/* --- WEEKLY CHART --- */}
      <div className="glass-card rounded-[2rem] p-6 mb-8 shadow-lg shadow-slate-200/50">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">
             {mode === 'FOOD' ? 'Калории за 7 дней' : 'Активность сканирования'}
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                    <XAxis 
                        dataKey="label" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 600}} 
                        dy={10}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(241, 245, 249, 0.4)'}} />
                    <Bar dataKey="value" radius={[6, 6, 6, 6]} barSize={32}>
                        {weeklyData.map((entry, index) => (
                            <Cell 
                                key={`cell-${index}`} 
                                fill={entry.isSelected ? (mode === 'FOOD' ? '#10B981' : '#6366f1') : '#e2e8f0'} 
                                className="transition-all duration-300 hover:opacity-80 cursor-pointer"
                                onClick={() => setSelectedDate(entry.date)}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
          </div>
      </div>

      {/* --- DATE NAVIGATOR --- */}
      <div className="flex items-center justify-between bg-white p-2 rounded-2xl shadow-sm border border-slate-100 mb-6">
          <button 
            onClick={handlePrevDay}
            className="p-3 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-800 transition-colors"
          >
              <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="flex flex-col items-center">
             <span className="text-lg font-bold text-slate-800">
                {getDayLabel(selectedDate)}
             </span>
             <span className="text-xs font-semibold text-slate-400">
                {new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(selectedDate)}
             </span>
          </div>

          <button 
            onClick={handleNextDay}
            disabled={isSameDay(selectedDate, new Date())}
            className="p-3 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
              <ChevronRight className="w-5 h-5" />
          </button>
      </div>

      {/* --- DAILY DETAILS --- */}
      {mode === 'FOOD' ? (
        <div className="space-y-6 animate-slide-up">
            {/* Summary Cards */}
            <div className="glass-card rounded-[2rem] p-8 bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-200">
                <div className="flex items-center gap-2 text-emerald-100 font-semibold uppercase tracking-wider text-xs mb-1">
                    <Flame className="w-4 h-4" /> Итого за день
                </div>
                <div className="text-5xl font-black tracking-tight mb-6">
                    {(dailyStats as any).cals} <span className="text-xl font-medium text-emerald-100">ккал</span>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                    <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center border border-white/10">
                         <div className="text-[10px] text-emerald-100 uppercase font-bold mb-1">Белки</div>
                         <div className="text-xl font-bold">{(dailyStats as any).p.toFixed(0)}г</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center border border-white/10">
                         <div className="text-[10px] text-amber-100 uppercase font-bold mb-1">Жиры</div>
                         <div className="text-xl font-bold">{(dailyStats as any).f.toFixed(0)}г</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center border border-white/10">
                         <div className="text-[10px] text-blue-100 uppercase font-bold mb-1">Угл.</div>
                         <div className="text-xl font-bold">{(dailyStats as any).c.toFixed(0)}г</div>
                    </div>
                </div>
            </div>

            {/* Meals List */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 px-2">Приемы пищи</h3>
                {dailyStats.items.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 rounded-2xl border border-slate-100 border-dashed">
                        <Utensils className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-slate-400 font-medium text-sm">В этот день вы ничего не сканировали</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {dailyStats.items.map((item) => {
                            const d = item.data as FoodData;
                            return (
                                <div key={item.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                                     <div className="w-12 h-12 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                                         {item.imagePreview ? <img src={item.imagePreview} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Utensils className="w-5 h-5 text-slate-300" /></div>}
                                     </div>
                                     <div className="flex-1 min-w-0">
                                         <h4 className="font-bold text-slate-800 truncate">{d.dishName}</h4>
                                         <div className="flex gap-3 text-xs text-slate-500 mt-1">
                                             <span className="flex items-center gap-1"><Leaf className="w-3 h-3 text-emerald-500"/>{d.macros.protein}г</span>
                                             <span className="flex items-center gap-1"><Droplet className="w-3 h-3 text-amber-500"/>{d.macros.fat}г</span>
                                             <span className="flex items-center gap-1"><Wheat className="w-3 h-3 text-blue-500"/>{d.macros.carbs}г</span>
                                         </div>
                                     </div>
                                     <div className="text-right">
                                         <span className="font-black text-slate-800">{d.calories}</span>
                                         <span className="text-xs text-slate-400 block font-semibold">ккал</span>
                                     </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
      ) : (
        <div className="space-y-6 animate-slide-up">
            {/* Body Summary */}
             {(dailyStats as any).lastScan ? (
                 <>
                    <div className="glass-card rounded-[2rem] p-6 bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-xl shadow-indigo-200 flex flex-col items-center text-center">
                        <div className="w-20 h-20 rounded-full border-4 border-white/20 mb-4 overflow-hidden bg-indigo-800">
                             {(dailyStats as any).lastScan.imagePreview ? <img src={(dailyStats as any).lastScan.imagePreview} className="w-full h-full object-cover" /> : <User className="w-10 h-10 text-white/50 m-auto mt-4" />}
                        </div>
                        <h3 className="text-2xl font-bold mb-1">{((dailyStats as any).lastScan.data as BodyData).bodyType}</h3>
                        <p className="text-indigo-200 font-medium text-sm mb-6">Тип телосложения</p>
                        
                        <div className="flex w-full gap-4">
                             <div className="flex-1 bg-white/10 rounded-2xl p-4 backdrop-blur-sm border border-white/10">
                                <div className="text-indigo-200 text-xs font-bold uppercase mb-1">Жир</div>
                                <div className="text-lg font-bold">{((dailyStats as any).lastScan.data as BodyData).estimatedBodyFat}</div>
                             </div>
                             <div className="flex-1 bg-white/10 rounded-2xl p-4 backdrop-blur-sm border border-white/10">
                                <div className="text-purple-200 text-xs font-bold uppercase mb-1">Мышцы</div>
                                <div className="text-lg font-bold">{((dailyStats as any).lastScan.data as BodyData).muscleMass}</div>
                             </div>
                        </div>
                    </div>
                    
                    <div className="glass-card rounded-[2rem] p-6">
                        <h4 className="font-bold text-slate-800 mb-3">Заключение за этот день</h4>
                        <p className="text-slate-600 text-sm leading-relaxed">
                            {((dailyStats as any).lastScan.data as BodyData).summary}
                        </p>
                    </div>
                 </>
             ) : (
                <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm">
                    <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <User className="w-8 h-8 text-indigo-300" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">Нет данных о форме</h3>
                    <p className="text-slate-500 max-w-xs mx-auto text-sm mt-2">
                        В этот день вы не загружали фото для анализа физической формы.
                    </p>
                </div>
             )}
        </div>
      )}

      {/* Close Button */}
      <div className="mt-8">
           <button 
             onClick={onClose}
             className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-lg shadow-slate-900/10"
           >
             Вернуться к сканеру
           </button>
      </div>

    </div>
  );
};