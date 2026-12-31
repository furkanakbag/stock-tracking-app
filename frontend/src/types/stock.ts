export type StockStatus = 'CRITICAL' | 'NORMAL';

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

export interface StockStatusFilter {
  category_id?: number;
  status?: StockStatus;
  search?: string;
  active_only?: 'false';
}
