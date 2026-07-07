import React, { useState, useCallback } from 'react';
import type { VerifyResult, HistoryItem, Bookmark } from '../types';
import { AppContext } from './AppContextValue';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lastResult, setLastResultState] = useState<VerifyResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

  const setLastResult = useCallback((r: VerifyResult) => {
    setLastResultState(r);
  }, []);

  const addToHistory = useCallback((item: HistoryItem) => {
    setHistory(prev => [item, ...prev.slice(0, 49)]);
  }, []);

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
      lastResult, history, bookmarks,
      setLastResult, addToHistory,
      addBookmark, removeBookmark, isBookmarked,
    }}>
      {children}
    </AppContext.Provider>
  );
}

