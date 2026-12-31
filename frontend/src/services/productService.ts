import { api } from './api';
import { type Product, type ProductDetailResponse, type ProductStatusResponse, type ProductPayload } from '../types';

export async function fetchProducts(): Promise<Product[]> {
  const res = await api.get<Product[]>('/products');
  return res.data;
}

export async function fetchProductDetail(id: string | string[]): Promise<ProductDetailResponse> {
  const res = await api.get<ProductDetailResponse>(`/products/${id}`);
  return res.data;
}

export async function createProduct(payload: ProductPayload): Promise<void> {
  await api.post('/products', payload);
}

export async function updateProduct(id: number, payload: ProductPayload): Promise<void> {
  await api.put(`/products/${id}`, payload);
}

export async function updateProductStatus(id: number, isActive: boolean): Promise<ProductStatusResponse> {
  const res = await api.patch<ProductStatusResponse>(`/products/${id}/status`, { is_active: isActive });
  return res.data;
}

export async function deleteProduct(id: number): Promise<void> {
  await api.delete(`/products/${id}`);
}
