export type MovementType = 'IN' | 'OUT';

export type StockStatus = 'CRITICAL' | 'NORMAL';

// İstek gövdeleri: alanlar servis katmanında doğrulandığı için "unknown" tutulur
export interface CategoryInput {
  name?: unknown;
  description?: string;
}

export interface ProductInput {
  sku?: unknown;
  name?: unknown;
  category_id?: unknown;
  critical_threshold?: unknown;
}

export interface MovementInput {
  product_id?: unknown;
  movement_type?: unknown;
  quantity?: unknown;
  description?: unknown;
}

// Sorgu (query string) filtreleri
export interface MovementFilter {
  product_id?: unknown;
  movement_type?: unknown;
}

export interface StockStatusFilter {
  category_id?: unknown;
  status?: unknown;
  active_only?: unknown;
  search?: unknown;
}

// v_stock_status VIEW satırı
export interface StockStatusRow {
  product_id: number;
  sku: string;
  product_name: string;
  category_id: number;
  category_name: string;
  critical_threshold: number;
  is_active: boolean;
  total_in: number;
  total_out: number;
  current_stock: number;
  stock_status: StockStatus;
}

export interface SequelizeLikeError {
  name?: string;
  parent?: { code?: string };
  original?: { code?: string };
  errors?: Array<{ path?: string; message?: string }>;
}
