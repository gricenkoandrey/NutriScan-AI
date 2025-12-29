import { HistoryItem } from '../types';

const HISTORY_KEY = 'nutriscan_history_v2';
const API_KEY_STORAGE = 'gemini_user_api_key';

export const saveApiKey = (key: string): void => {
  localStorage.setItem(API_KEY_STORAGE, key);
};

export const getApiKey = (): string | null => {
  return localStorage.getItem(API_KEY_STORAGE);
};

export const removeApiKey = (): void => {
  localStorage.removeItem(API_KEY_STORAGE);
};

export const saveHistoryItem = (item: HistoryItem): void => {
  try {
    const existingHistory = getHistoryItems();
    const updatedHistory = [item, ...existingHistory].slice(0, 50);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('Failed to save history:', error);
  }
};

export const updateHistoryFeedback = (id: string, feedback: 'positive' | 'negative'): void => {
  try {
    const items = getHistoryItems();
    const index = items.findIndex(item => item.id === id);
    if (index !== -1) {
      items[index].feedback = feedback;
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    }
  } catch (error) {
    console.error('Failed to update feedback:', error);
  }
};

export const getHistoryItems = (): HistoryItem[] => {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('Failed to read history:', error);
    return [];
  }
};

export const clearHistory = (): void => {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Failed to clear history:', error);
  }
};