import React from 'react';
import { HistoryItem, AnalysisMode, FoodData, BodyData } from '../types';
import { ChevronRight, Trash2, TrendingUp, Utensils, User, Image as ImageIcon } from 'lucide-react';

interface HistoryViewProps {
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
  onClose: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ items, onSelect, onClear, onClose }) => {
  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  };

  const getSummary = (item: HistoryItem) => {
    if (item.data.type === 'FOOD') {
        const data = item.data as FoodData;
        return (
            <div className="flex items-center gap-2 mt-2">
                 <span className="font-extrabold text-emerald-600 text-sm bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100">{data.calories} ккал</span>
            </div>
        );
    } else {
        const data = item.data as BodyData;
        return (
             <div className="flex items-center gap-2 mt-2">
                 <span className="font-bold text-indigo-600 text-sm bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100">{data.bodyType}</span>
            </div>
        );
    }
  };

  const getTitle = (item: HistoryItem) => {
      return item.data.type === 'FOOD' ? (item.data as FoodData).dishName : 'Анализ формы';
  }

  return (
    <div className="animate-fade-in pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
            <h2 className="text-3xl font-extrabold text-slate-900">История</h2>
            <p className="text-slate-500 font-medium">Ваши прошлые анализы</p>
        </div>
        {items.length > 0 && (
          <button 
            onClick={onClear}
            className="p-3 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-colors border border-red-100"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="text-center py-24 glass-card rounded-3xl mx-4">
          <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
             <TrendingUp className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Здесь пока пусто</h3>
          <p className="text-slate-500 mb-8 max-w-xs mx-auto">
            История появится после первого сканирования.
          </p>
          <button 
            onClick={onClose}
            className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-black transition-all shadow-lg shadow-slate-900/20"
          >
            Начать
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((item) => (
            <div 
              key={item.id}
              onClick={() => onSelect(item)}
              className="group glass-card p-3 rounded-2xl hover:border-emerald-300 transition-all duration-300 cursor-pointer flex items-center justify-between relative overflow-hidden transform hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                  {/* Thumbnail Image */}
                  <div className="h-20 w-20 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200 relative">
                     {item.imagePreview ? (
                         <img src={item.imagePreview} alt="Thumbnail" className="w-full h-full object-cover" />
                     ) : (
                        <div className="w-full h-full flex items-center justify-center">
                             {item.data.type === 'FOOD' ? (
                                <Utensils className="w-6 h-6 text-slate-300" />
                             ) : (
                                <User className="w-6 h-6 text-slate-300" />
                             )}
                        </div>
                     )}
                     <div className={`absolute top-1 left-1 w-2 h-2 rounded-full ${item.data.type === 'FOOD' ? 'bg-emerald-500' : 'bg-indigo-500'}`}></div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                        {formatDate(item.timestamp)}
                    </span>
                    
                    <h3 className="text-lg font-bold text-slate-800 truncate group-hover:text-emerald-700 transition-colors">
                        {getTitle(item)}
                    </h3>
                    
                    {getSummary(item)}
                  </div>
              </div>
              
              <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300 ml-2">
                   <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-white" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};