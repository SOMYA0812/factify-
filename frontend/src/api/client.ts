import axios from 'axios';
import type { VerifyResult } from '../types';

const api = axios.create({ baseURL: '/api', timeout: 30000 });

export async function verifyText(text: string, sourceUrl?: string): Promise<VerifyResult> {
  const { data } = await api.post('/verify/text', { text, source_url: sourceUrl });
  return data;
}

export async function verifyURL(url: string): Promise<VerifyResult> {
  const { data } = await api.post('/verify/url', { url });
  return data;
}

export async function verifyFile(file: File): Promise<VerifyResult> {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/verify/file', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function getHistory(verdict?: string) {
  const { data } = await api.get('/history', { params: verdict ? { verdict } : {} });
  return data;
}

export async function deleteHistory(id: string) {
  await api.delete(`/history/${id}`);
}

export async function getBookmarks() {
  const { data } = await api.get('/bookmarks');
  return data;
}

export async function addBookmark(bm: object) {
  const { data } = await api.post('/bookmarks', bm);
  return data;
}

export async function removeBookmark(id: string) {
  await api.delete(`/bookmarks/${id}`);
}
