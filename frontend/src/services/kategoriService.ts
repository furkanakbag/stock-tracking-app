import { api } from './api';
import { type Kategori, type KategoriPayload } from '../types';

export async function kategorileriGetir(): Promise<Kategori[]> {
  const res = await api.get<Kategori[]>('/kategoriler');
  return res.data;
}

export async function kategoriEkle(payload: KategoriPayload): Promise<void> {
  await api.post('/kategoriler', payload);
}

export async function kategoriSil(id: number): Promise<void> {
  await api.delete(`/kategoriler/${id}`);
}
