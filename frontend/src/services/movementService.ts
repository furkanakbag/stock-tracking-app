import { api } from './api';
import { type MovementPayload, type StockMovement } from '../types';

export async function fetchMovements(): Promise<StockMovement[]> {
  const res = await api.get<StockMovement[]>('/movements');
  return res.data;
}

export async function createMovement(payload: MovementPayload): Promise<void> {
  await api.post('/movements', payload);
}
