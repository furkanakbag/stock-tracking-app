import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

export const sequelize = new Sequelize(
  process.env.DB_NAME || 'stock_tracking_db',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASS || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    logging: false,
  }
);

export async function initDatabase(): Promise<void> {
  await sequelize.authenticate();
  console.log('PostgreSQL connection established.');

  // Tabloları oluştur (mevcut tabloları korur)
  await sequelize.sync();

  // Veritabanı düzeyinde pozitif miktar ve negatif olmayan eşik kısıtları
  await sequelize.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_t_stock_movements_quantity_positive'
      ) THEN
        ALTER TABLE t_stock_movements
        ADD CONSTRAINT chk_t_stock_movements_quantity_positive CHECK (quantity > 0);
      END IF;

      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_t_products_critical_threshold_non_negative'
      ) THEN
        ALTER TABLE t_products
        ADD CONSTRAINT chk_t_products_critical_threshold_non_negative CHECK (critical_threshold >= 0);
      END IF;
    END $$;
  `);

  // v_stock_status VIEW'ini oluştur / güncelle
  await sequelize.query(`
    CREATE OR REPLACE VIEW v_stock_status AS
    SELECT
      p.id AS product_id,
      p.sku,
      p.name AS product_name,
      p.category_id,
      c.name AS category_name,
      p.critical_threshold,
      p.is_active,
      COALESCE(SUM(CASE WHEN sm.movement_type = 'IN' THEN sm.quantity ELSE 0 END), 0)::INTEGER AS total_in,
      COALESCE(SUM(CASE WHEN sm.movement_type = 'OUT' THEN sm.quantity ELSE 0 END), 0)::INTEGER AS total_out,
      (
        COALESCE(SUM(CASE WHEN sm.movement_type = 'IN' THEN sm.quantity ELSE 0 END), 0) -
        COALESCE(SUM(CASE WHEN sm.movement_type = 'OUT' THEN sm.quantity ELSE 0 END), 0)
      )::INTEGER AS current_stock,
      CASE
        WHEN (
          COALESCE(SUM(CASE WHEN sm.movement_type = 'IN' THEN sm.quantity ELSE 0 END), 0) -
          COALESCE(SUM(CASE WHEN sm.movement_type = 'OUT' THEN sm.quantity ELSE 0 END), 0)
        ) <= p.critical_threshold THEN 'CRITICAL'
        ELSE 'NORMAL'
      END AS stock_status
    FROM t_products p
    INNER JOIN t_categories c ON c.id = p.category_id
    LEFT JOIN t_stock_movements sm ON sm.product_id = p.id
    GROUP BY p.id, p.sku, p.name, p.category_id, c.name, p.critical_threshold, p.is_active;
  `);

  console.log('Tables, constraints and the v_stock_status VIEW are ready.');
}
