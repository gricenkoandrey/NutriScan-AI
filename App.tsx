import React, { useState, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ImageCropper } from './components/ImageCropper';
import { AnalysisResult } from './components/AnalysisResult';
import { LoadingState } from './components/LoadingState';
import { HistoryView } from './components/HistoryView';
import { StatsView } from './components/StatsView';
import { ApiKeyModal } from './components/ApiKeyModal';
import { ModeSelector } from './components/ModeSelector';
import { Onboarding } from './components/Onboarding';
import { SplashScreen } from './components/SplashScreen'; // Import Splash
import { analyzeImage, fileToGenerativePart, detectImageMode } from './services/gemini';
import { saveHistoryItem, getHistoryItems, clearHistory, getApiKey, saveApiKey, removeApiKey, updateHistoryFeedback } from './services/storage';
import { AppState, AnalysisResultData, HistoryItem, AnalysisMode } from './types';
import { ScanLine, History, ArrowLeft, Send, Key, ShieldCheck, BarChart3 } from 'lucide-react';

const App: React.FC = () => {
  // Start with SPLASH screen
  const [appState, setAppState] = useState<AppState>(AppState.SPLASH);
  const [mode, setMode] = useState<AnalysisMode>('FOOD');
  const [data, setData] = useState<AnalysisResultData | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [userApiKey, setUserApiKey] = useState<string | null>(null);
  
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [currentFeedback, setCurrentFeedback] = useState<'positive' | 'negative' | undefined>(undefined);

  useEffect(() => {
    // 1. Initialize Data
    const storedKey = getApiKey();
    if (storedKey) {
      setUserApiKey(storedKey);
    }
    setHistoryItems(getHistoryItems());

    // 2. Handle Splash Screen Timer
    if (appState === AppState.SPLASH) {
        const timer = setTimeout(() => {
            setAppState(AppState.ONBOARDING);
        }, 2500); // Show splash for 2.5 seconds
        return () => clearTimeout(timer);
    }
  }, [appState]);

  const handleOnboardingComplete = () => {
      setAppState(AppState.IDLE);
  };

  const handleApiKeySave = (key: string, remember: boolean) => {
    if (remember) {
      saveApiKey(key);
    }
    setUserApiKey(key);
    setAppState(AppState.IDLE);
    setError(null);
  };

  const handleRemoveKey = () => {
      if(window.confirm("Удалить ваш персональный API ключ и переключиться на общий?")) {
        removeApiKey();
        setUserApiKey(null);
        setAppState(AppState.IDLE);
      }
  }

  const handleOpenAuth = () => {
      setAppState(AppState.AUTH);
  }

  const handleCloseAuth = () => {
      if (appState === AppState.AUTH) {
          setAppState(AppState.IDLE);
      }
  }

  const handleImageSelect = async (file: File) => {
    const activeKey = userApiKey || process.env.API_KEY;
    
    if (!activeKey) {
       setAppState(AppState.AUTH);
       return;
    }

    try {
      setAppState(AppState.DETECTING_MODE);
      const base64Data = await fileToGenerativePart(file);
      const detectedMode = await detectImageMode(base64Data, file.type, activeKey);
      setMode(detectedMode);
      
      const objectUrl = URL.createObjectURL(file);
      setImageSrc(objectUrl);
      setAppState(AppState.CROP);
    } catch (e) {
      console.error("Detection error:", e);
      const objectUrl = URL.createObjectURL(file);
      setImageSrc(objectUrl);
      setAppState(AppState.CROP);
    }
  };

  const handleCropCancel = () => {
    setImageSrc(null);
    setAppState(AppState.IDLE);
  };

  // Helper to create small thumbnail for storage
  const createThumbnail = (blob: Blob): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = URL.createObjectURL(blob);
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            // Scale down to 150px max to save LocalStorage space
            const maxDim = 150;
            const scale = maxDim / Math.max(img.width, img.height);
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            
            if (ctx) {
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                // Low quality jpeg to save space
                resolve(canvas.toDataURL('image/jpeg', 0.6));
            } else {
                resolve("");
            }
        };
        img.onerror = () => resolve("");
    });
  };

  const handleCropComplete = async (croppedBlob: Blob) => {
    const activeKey = userApiKey || process.env.API_KEY;

    if (!activeKey) {
        setAppState(AppState.AUTH);
        return;
    }

    try {
      setAppState(AppState.ANALYZING);
      setError(null);

      // Create Object URL for immediate display
      const objectUrl = URL.createObjectURL(croppedBlob);
      setImageSrc(objectUrl);
      
      // Generate thumbnail for storage IN PARALLEL with analysis to save time
      const thumbnailPromise = createThumbnail(croppedBlob);

      const file = new File([croppedBlob], "cropped.jpg", { type: "image/jpeg" });
      const base64Data = await fileToGenerativePart(file);

      const result = await analyzeImage(base64Data, "image/jpeg", mode, activeKey);
      const thumbnail = await thumbnailPromise;
      
      const newItem: HistoryItem = {
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          mode: mode,
          data: result,
          imagePreview: thumbnail
      };

      saveHistoryItem(newItem);
      
      setData(result);
      setCurrentId(newItem.id);
      setCurrentFeedback(undefined);
      setAppState(AppState.RESULT);
    } catch (err: any) {
      console.error(err);
      
      let errorMessage = 'Произошла ошибка при анализе.';
      
      if (err.message === "NOT_FOOD_DETECTED") {
          errorMessage = 'На изображении не найдена еда. Пожалуйста, сфотографируйте блюдо или напиток.';
      } else if (err.message === "NOT_BODY_DETECTED") {
          errorMessage = 'На изображении не найдена фигура человека. Пожалуйста, сделайте фото в полный рост или по пояс.';
      } else if (err.message === "INVALID_API_KEY" || err.message.includes("429")) {
          if (!userApiKey) {
             errorMessage = 'Лимит бесплатных запросов исчерпан. Пожалуйста, введите свой бесплатный API ключ Gemini.';
             setTimeout(() => setAppState(AppState.AUTH), 2000);
          } else {
             errorMessage = 'Ваш API ключ недействителен или исчерпал лимит. Попробуйте обновить его.';
             removeApiKey();
             setUserApiKey(null);
             setTimeout(() => setAppState(AppState.AUTH), 2000);
          }
      } 

      setError(errorMessage);
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setData(null);
    setImageSrc(null);
    setError(null);
    setCurrentId(null);
  };

  const toggleHistory = () => {
    if (appState === AppState.HISTORY) {
      handleReset();
    } else {
      setHistoryItems(getHistoryItems());
      setAppState(AppState.HISTORY);
    }
  };

  const toggleStats = () => {
    if (appState === AppState.STATS) {
      handleReset();
    } else {
      setHistoryItems(getHistoryItems());
      setAppState(AppState.STATS);
    }
  };

  const handleHistorySelect = (item: HistoryItem) => {
    setData(item.data);
    // If we have a stored preview, use it as the source, otherwise null
    setImageSrc(item.imagePreview || null); 
    setCurrentId(item.id);
    setCurrentFeedback(item.feedback);
    setAppState(AppState.RESULT);
  };

  const handleFeedback = (feedback: 'positive' | 'negative') => {
    if (currentId) {
      updateHistoryFeedback(currentId, feedback);
      setCurrentFeedback(feedback);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Вы уверены, что хотите очистить всю историю?')) {
      clearHistory();
      setHistoryItems([]);
    }
  };

  // --- RENDER STATES ---

  if (appState === AppState.SPLASH) {
      return <SplashScreen />;
  }

  if (appState === AppState.ONBOARDING) {
      return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen text-slate-900 flex flex-col selection:bg-emerald-500 selection:text-white">
      {/* Auth Modal */}
      {appState === AppState.AUTH && (
          <ApiKeyModal onSave={handleApiKeySave} onClose={handleCloseAuth} />
      )}

      {/* Navbar */}
      <header className="fixed top-0 z-40 w-full backdrop-blur-xl bg-white/70 border-b border-slate-200/50 transition-all duration-200">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
           <div className="flex items-center space-x-3 cursor-pointer group" onClick={handleReset}>
              <div className="bg-gradient-to-tr from-emerald-500 to-teal-400 p-2 rounded-xl shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300">
                <ScanLine className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-800">NutriScan</span>
           </div>
           
           <div className="flex items-center gap-2">
            {userApiKey ? (
                 <button 
                 onClick={handleRemoveKey}
                 className="p-2.5 rounded-full text-emerald-600 bg-emerald-50 hover:bg-red-50 hover:text-red-500 transition-colors border border-emerald-100"
                 title="Используется ваш ключ (Нажмите, чтобы удалить)"
               >
                 <ShieldCheck className="w-5 h-5" />
               </button>
            ) : (
                <button 
                onClick={handleOpenAuth}
                className="p-2.5 rounded-full text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                title="Ввести свой API ключ"
              >
                <Key className="w-5 h-5" />
              </button>
            )}

            <button 
                onClick={toggleStats}
                className={`p-2.5 rounded-full transition-all duration-200 ${
                appState === AppState.STATS 
                    ? 'bg-slate-200 text-slate-900' 
                    : 'text-slate-500 hover:bg-white hover:text-indigo-600 hover:shadow-md'
                }`}
                title="Статистика"
            >
                <BarChart3 className="w-5 h-5" />
            </button>

            <button 
                onClick={toggleHistory}
                className={`p-2.5 rounded-full transition-all duration-200 ${
                appState === AppState.HISTORY 
                    ? 'bg-slate-200 text-slate-900' 
                    : 'text-slate-500 hover:bg-white hover:text-emerald-600 hover:shadow-md'
                }`}
                title="История"
            >
                {appState === AppState.HISTORY ? (
                    <ArrowLeft className="w-5 h-5" />
                ) : (
                    <History className="w-5 h-5" />
                )}
            </button>
           </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-3xl mx-auto w-full px-4 py-24">
        
        {appState === AppState.IDLE && (
            <ModeSelector mode={mode} onChange={setMode} />
        )}

        {appState === AppState.IDLE && (
          <ImageUploader onImageSelect={handleImageSelect} mode={mode} />
        )}

        {appState === AppState.DETECTING_MODE && (
           <LoadingState mode={mode} customText="Определяем тип фото..." />
        )}

        {appState === AppState.CROP && imageSrc && (
          <ImageCropper 
            imageSrc={imageSrc} 
            onCropComplete={handleCropComplete} 
            onCancel={handleCropCancel} 
          />
        )}

        {appState === AppState.ANALYZING && (
          <LoadingState mode={mode} />
        )}

        {appState === AppState.HISTORY && (
          <HistoryView 
            items={historyItems} 
            onSelect={handleHistorySelect}
            onClear={handleClearHistory}
            onClose={handleReset}
          />
        )}

        {appState === AppState.STATS && (
          <StatsView 
             items={historyItems}
             onClose={handleReset}
             onClear={handleClearHistory}
          />
        )}

        {appState === AppState.ERROR && (
          <div className="flex flex-col items-center justify-center h-[50vh] text-center animate-fade-in">
            <div className="glass-card p-8 rounded-[2rem] shadow-xl shadow-red-100/50 max-w-md border-red-100">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">⚠️</span>
                </div>
                <h3 className="text-xl font-bold text-red-600 mb-2">Ошибка анализа</h3>
                <p className="text-slate-600 mb-6 leading-relaxed">{error}</p>
                <div className="space-y-3 w-full">
                    <button 
                        onClick={handleReset}
                        className="w-full bg-slate-900 text-white px-6 py-3.5 rounded-xl font-bold hover:bg-black transition-all"
                    >
                        Попробовать снова
                    </button>
                    {!userApiKey && (error?.includes("Лимит") || error?.includes("API")) && (
                         <button 
                         onClick={handleOpenAuth}
                         className="w-full bg-emerald-50 text-emerald-700 px-6 py-3.5 rounded-xl font-bold hover:bg-emerald-100 transition-all"
                     >
                         Ввести свой ключ
                     </button>
                    )}
                </div>
            </div>
          </div>
        )}

        {appState === AppState.RESULT && data && (
          <AnalysisResult 
            data={data} 
            imageSrc={imageSrc} 
            onReset={handleReset} 
            feedback={currentFeedback}
            onFeedback={handleFeedback}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="py-8 text-center bg-white/40 backdrop-blur-md border-t border-slate-200/50">
        <div className="max-w-4xl mx-auto px-4 flex flex-col items-center gap-4">
          <p className="text-slate-400 text-sm font-semibold">© 2025 NutriScan AI. Premium Edition.</p>
          <a 
            href="https://t.me/gricenkoandrey" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="group inline-flex items-center gap-2 text-white font-bold transition-all bg-gradient-to-r from-blue-500 to-indigo-500 px-5 py-2.5 rounded-full shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-0.5"
          >
            <Send className="w-4 h-4" />
            <span>@gricenkoandrey</span>
          </a>
        </div>
      </footer>
    </div>
  );
};

export default App;