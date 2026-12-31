import { api } from './api';
import { type StokDurumuFiltre, type StokDurumuRow } from '../types';

export async function stokDurumuGetir(params: StokDurumuFiltre): Promise<StokDurumuRow[]> {
  const res = await api.get<StokDurumuRow[]>('/stok-durumu', { params });
  return res.data;
}
