import { type StockMovement } from './movement';
import { type StockStatusRow } from './stock';

export interface Product {
  id: number;
  sku: string;
  name: string;
  category_id: number;
  critical_threshold: number;
  is_active: boolean;
  category?: {
    id: number;
    name: string;
  };
}

export interface ProductPayload {
  sku: string;
  name: string;
  category_id: number | null;
  critical_threshold: number;
}

export interface ProductStatusResponse {
  message: string;
  product: Product;
}

export interface ProductDetailResponse {
  product: Product;
  summary: StockStatusRow | null;
  movements: StockMovement[];
}
