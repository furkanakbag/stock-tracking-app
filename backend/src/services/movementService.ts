import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';
import { Category, StockMovement, Product } from '../models';
import { HttpError } from '../utils/HttpError';
import type { MovementFilter, MovementInput, MovementType } from '../types';

const productInclude = {
  model: Product,
  as: 'product',
  attributes: ['id', 'sku', 'name', 'is_active'],
  include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
};

// Son stok hareketlerini ilişkili ürün ve kategoriyle listele
export async function listMovements(filter: MovementFilter) {
  const where: Record<string, unknown> = {};

  if (filter.product_id) {
    where.product_id = Number(filter.product_id);
  }
  if (filter.movement_type === 'IN' || filter.movement_type === 'OUT') {
    where.movement_type = filter.movement_type;
  }

  return StockMovement.findAll({
    where,
    include: [productInclude],
    order: [['created_at', 'DESC'], ['id', 'DESC']],
    limit: 100,
  });
}

// Yeni stok hareketi kaydet (Transaction + FOR UPDATE satır kilidi)
export async function createMovement(input: MovementInput) {
  const { product_id, movement_type, quantity, description } = input;

  const productId = Number(product_id);
  const amount = Number(quantity);
  const movementType = String(movement_type || '').toUpperCase() as MovementType;

  if (!Number.isInteger(productId) || productId <= 0) {
    throw new HttpError(400, 'Geçerli bir ürün seçmelisiniz.');
  }
  if (movementType !== 'IN' && movementType !== 'OUT') {
    throw new HttpError(400, 'Hareket tipi Giriş veya Çıkış olmalıdır.');
  }
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new HttpError(400, 'Miktar sıfırdan büyük bir tam sayı olmalıdır.');
  }

  const createdMovement = await sequelize.transaction(async (t) => {
    // Ürün satırını kilitle (FOR UPDATE): aynı ürün için eşzamanlı işlemleri sıraya sokar
    const product = await Product.findByPk(productId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!product) {
      throw new HttpError(404, 'Seçilen ürün bulunamadı.');
    }
    if (!product.is_active) {
      throw new HttpError(400, 'Pasif durumdaki bir ürüne stok hareketi işlenemez.');
    }

    if (movementType === 'OUT') {
      const [stockResult] = await sequelize.query<{ current_stock: number }>(
        `SELECT
          (
            COALESCE(SUM(CASE WHEN movement_type = 'IN' THEN quantity ELSE 0 END), 0) -
            COALESCE(SUM(CASE WHEN movement_type = 'OUT' THEN quantity ELSE 0 END), 0)
          )::INTEGER AS current_stock
         FROM t_stock_movements
         WHERE product_id = :productId`,
        {
          replacements: { productId },
          type: QueryTypes.SELECT,
          transaction: t,
        }
      );

      const currentStock = stockResult?.current_stock ?? 0;

      if (amount > currentStock) {
        // Hata fırlatıldığında Sequelize transaction'ı otomatik ROLLBACK yapar
        throw new HttpError(
          400,
          `Yetersiz stok! "${product.name}" için mevcut stok ${currentStock} adet, talep edilen çıkış ${amount} adet. İşlem geri alındı.`
        );
      }
    }

    return StockMovement.create(
      {
        product_id: productId,
        movement_type: movementType,
        quantity: amount,
        description: description ? String(description).trim() : null,
      },
      { transaction: t }
    );
  });

  return StockMovement.findByPk(createdMovement.id, {
    include: [productInclude],
  });
}
