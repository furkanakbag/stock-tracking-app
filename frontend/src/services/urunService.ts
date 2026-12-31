import { api } from './api';
import { type Urun, type UrunDetayResponse, type UrunDurumResponse, type UrunPayload } from '../types';

export async function urunleriGetir(): Promise<Urun[]> {
  const res = await api.get<Urun[]>('/urunler');
  return res.data;
}

export async function urunDetayGetir(id: string | string[]): Promise<UrunDetayResponse> {
  const res = await api.get<UrunDetayResponse>(`/urunler/${id}`);
  return res.data;
}

export async function urunEkle(payload: UrunPayload): Promise<void> {
  await api.post('/urunler', payload);
}

export async function urunGuncelle(id: number, payload: UrunPayload): Promise<void> {
  await api.put(`/urunler/${id}`, payload);
}

export async function urunDurumGuncelle(id: number, aktif: boolean): Promise<UrunDurumResponse> {
  const res = await api.patch<UrunDurumResponse>(`/urunler/${id}/durum`, { aktif });
  return res.data;
}

export async function urunSil(id: number): Promise<void> {
  await api.delete(`/urunler/${id}`);
}
