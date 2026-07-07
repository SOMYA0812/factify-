import { createContext } from 'react';
import type { VerifyResult, HistoryItem, Bookmark } from '../types';

export interface AppState {
  lastResult: VerifyResult | null;
  history: HistoryItem[];
  bookmarks: Bookmark[];
  setLastResult: (r: VerifyResult) => void;
  addToHistory: (item: HistoryItem) => void;
  addBookmark: (b: Bookmark) => void;
  removeBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
}

export const AppContext = createContext<AppState | null>(null);
