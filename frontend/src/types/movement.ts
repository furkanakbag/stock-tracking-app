export type MovementType = 'IN' | 'OUT';

export interface StockMovement {
  id: number;
  product_id: number;
  movement_type: MovementType;
  quantity: number;
  description: string | null;
  created_at: string;
  product?: {
    id: number;
    sku: string;
    name: string;
    is_active: boolean;
    category?: {
      id: number;
      name: string;
    };
  };
}

export interface MovementPayload {
  product_id: number;
  movement_type: MovementType;
  quantity: number;
  description: string;
}
