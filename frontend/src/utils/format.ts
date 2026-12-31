import { type MovementType, type StockStatus } from '../types';

// Kod değerlerinin ekranda gösterilen Türkçe karşılıkları
export const MOVEMENT_TYPE_LABELS: Record<MovementType, string> = {
  IN: 'Giriş',
  OUT: 'Çıkış',
};

export const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  CRITICAL: 'Kritik',
  NORMAL: 'Normal',
};

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('tr-TR');
}
