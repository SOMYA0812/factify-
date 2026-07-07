// Shared TypeScript types across Factify frontend

export type Verdict = 'TRUE' | 'PARTIALLY TRUE' | 'FALSE';

export interface Source {
  name: string;
  url: string;
  reliability: number;
}

export interface CredibilityData {
  credibility_score: number;
  misinformation_signals: number;
  credibility_signals: number;
}

export interface VerifyResult {
  verdict: Verdict;
  confidence: number;
  composite_score: number;
  raw_model_score: number;
  explanation: string;
  credibility: CredibilityData;
  sources: Source[];
  source_url?: string;
  word_count: number;
  analysed_at: string;
  model_pipeline: string;
}

export interface HistoryItem {
  id: string;
  text: string;
  verdict: Verdict;
  confidence: number;
  analysed_at: string;
}

export interface Bookmark extends HistoryItem {
  note?: string;
}

export interface TrendingTopic {
  topic: string;
  count: number;
  verdict: Verdict;
}
