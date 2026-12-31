import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';
import type { StockStatusFilter, StockStatusRow } from '../types';

export async function listStockStatus(filter: StockStatusFilter) {
  const conditions: string[] = [];
  const replacements: Record<string, unknown> = {};

  if (filter.category_id) {
    conditions.push('category_id = :categoryId');
    replacements.categoryId = Number(filter.category_id);
  }

  if (filter.status === 'CRITICAL' || filter.status === 'NORMAL') {
    conditions.push('stock_status = :status');
    replacements.status = filter.status;
  }

  if (filter.active_only !== 'false') {
    conditions.push('is_active = true');
  }

  if (filter.search && String(filter.search).trim()) {
    conditions.push('(LOWER(product_name) LIKE :search OR LOWER(sku) LIKE :search)');
    replacements.search = `%${String(filter.search).trim().toLowerCase()}%`;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  return sequelize.query<StockStatusRow>(
    `SELECT
      product_id,
      sku,
      product_name,
      category_id,
      category_name,
      critical_threshold,
      is_active,
      total_in,
      total_out,
      current_stock,
      stock_status
     FROM v_stock_status
     ${whereClause}
     ORDER BY
       CASE WHEN stock_status = 'CRITICAL' THEN 0 ELSE 1 END,
       current_stock ASC,
       product_name ASC`,
    {
      replacements,
      type: QueryTypes.SELECT,
    }
  );
}
