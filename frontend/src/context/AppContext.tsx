import React, { createContext, useContext, useState, useCallback } from 'react';
import type { VerifyResult, HistoryItem, Bookmark } from '../types';

interface AppState {
  lastResult: VerifyResult | null;
  history: HistoryItem[];
  bookmarks: Bookmark[];
  sidebarOpen: boolean;
  setLastResult: (r: VerifyResult) => void;
  addToHistory: (item: HistoryItem) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (v: boolean) => void;
  addBookmark: (b: Bookmark) => void;
  removeBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lastResult, setLastResultState] = useState<VerifyResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const setLastResult = useCallback((r: VerifyResult) => {
    setLastResultState(r);
  }, []);

  const addToHistory = useCallback((item: HistoryItem) => {
    setHistory(prev => [item, ...prev.slice(0, 49)]);
  }, []);

  const toggleSidebar = useCallback(() => setSidebarOpen(o => !o), []);

  const addBookmark = useCallback((b: Bookmark) => {
    setBookmarks(prev => {
      if (prev.some(x => x.id === b.id)) return prev;
      return [b, ...prev];
    });
  }, []);

  const removeBookmark = useCallback((id: string) => {
    setBookmarks(prev => prev.filter(b => b.id !== id));
  }, []);

  const isBookmarked = useCallback(
    (id: string) => bookmarks.some(b => b.id === id),
    [bookmarks]
  );

  return (
    <AppContext.Provider value={{
      lastResult, history, bookmarks, sidebarOpen,
      setLastResult, addToHistory, toggleSidebar, setSidebarOpen,
      addBookmark, removeBookmark, isBookmarked,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
