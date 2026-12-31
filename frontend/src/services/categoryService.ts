import { api } from './api';
import { type Category, type CategoryPayload } from '../types';

export async function fetchCategories(): Promise<Category[]> {
  const res = await api.get<Category[]>('/categories');
  return res.data;
}

export async function createCategory(payload: CategoryPayload): Promise<void> {
  await api.post('/categories', payload);
}

export async function deleteCategory(id: number): Promise<void> {
  await api.delete(`/categories/${id}`);
}
