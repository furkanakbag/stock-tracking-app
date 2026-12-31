import { api } from './api';
import { type StockStatusFilter, type StockStatusRow } from '../types';

export async function fetchStockStatus(params: StockStatusFilter): Promise<StockStatusRow[]> {
  const res = await api.get<StockStatusRow[]>('/stock-status', { params });
  return res.data;
}
