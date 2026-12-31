import { api } from './api';
import { type HareketPayload, type StokHareketi } from '../types';

export async function hareketleriGetir(): Promise<StokHareketi[]> {
  const res = await api.get<StokHareketi[]>('/hareketler');
  return res.data;
}

export async function hareketEkle(payload: HareketPayload): Promise<void> {
  await api.post('/hareketler', payload);
}
