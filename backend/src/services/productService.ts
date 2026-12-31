import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';
import { Category, StockMovement, Product } from '../models';
import { HttpError } from '../utils/HttpError';
import type { StockStatusRow, ProductInput } from '../types';

const categoryInclude = { model: Category, as: 'category', attributes: ['id', 'name'] };

export async function listProducts() {
  return Product.findAll({
    include: [categoryInclude],
    order: [['id', 'DESC']],
  });
}

// Tek ürün kartı: temel bilgi + v_stock_status özeti + kronolojik hareket geçmişi
export async function getProductDetail(id: number) {
  if (Number.isNaN(id)) {
    throw new HttpError(400, 'Geçersiz ürün ID.');
  }

  const product = await Product.findByPk(id, { include: [categoryInclude] });

  if (!product) {
    throw new HttpError(404, 'Ürün bulunamadı.');
  }

  const [summary] = await sequelize.query<StockStatusRow>(
    'SELECT * FROM v_stock_status WHERE product_id = :productId',
    {
      replacements: { productId: id },
      type: QueryTypes.SELECT,
    }
  );

  const movements = await StockMovement.findAll({
    where: { product_id: id },
    order: [['created_at', 'DESC'], ['id', 'DESC']],
  });

  return { product, summary: summary || null, movements };
}

export async function createProduct(input: ProductInput) {
  const { sku, name, category_id, critical_threshold } = input;

  if (!sku || !String(sku).trim()) {
    throw new HttpError(400, 'SKU kodu zorunludur.');
  }
  if (!name || !String(name).trim()) {
    throw new HttpError(400, 'Ürün adı zorunludur.');
  }
  if (!category_id) {
    throw new HttpError(400, 'Kategori seçimi zorunludur.');
  }

  const category = await Category.findByPk(Number(category_id));
  if (!category) {
    throw new HttpError(400, 'Seçilen kategori bulunamadı.');
  }

  const threshold = Number(critical_threshold ?? 5);
  if (!Number.isInteger(threshold) || threshold < 0) {
    throw new HttpError(400, 'Kritik stok eşiği 0 veya pozitif bir tam sayı olmalıdır.');
  }

  const product = await Product.create({
    sku: String(sku).trim().toUpperCase(),
    name: String(name).trim(),
    category_id: Number(category_id),
    critical_threshold: threshold,
  });

  return Product.findByPk(product.id, { include: [categoryInclude] });
}

export async function updateProduct(id: number, input: ProductInput) {
  const product = await Product.findByPk(id);
  if (!product) {
    throw new HttpError(404, 'Ürün bulunamadı.');
  }

  const { sku, name, category_id, critical_threshold } = input;

  if (!sku || !String(sku).trim() || !name || !String(name).trim() || !category_id) {
    throw new HttpError(400, 'SKU, ürün adı ve kategori alanları zorunludur.');
  }

  const threshold = Number(critical_threshold ?? 0);
  if (!Number.isInteger(threshold) || threshold < 0) {
    throw new HttpError(400, 'Kritik eşik 0 veya daha büyük tam sayı olmalıdır.');
  }

  await product.update({
    sku: String(sku).trim().toUpperCase(),
    name: String(name).trim(),
    category_id: Number(category_id),
    critical_threshold: threshold,
  });

  return Product.findByPk(id, { include: [categoryInclude] });
}

// Yumuşak pasifleştirme / aktifleştirme
export async function updateProductStatus(id: number, isActive: unknown) {
  if (typeof isActive !== 'boolean') {
    throw new HttpError(400, 'is_active alanı boolean olmalıdır.');
  }

  const product = await Product.findByPk(id);
  if (!product) {
    throw new HttpError(404, 'Ürün bulunamadı.');
  }

  await product.update({ is_active: isActive });
  return {
    message: isActive ? 'Ürün tekrar aktifleştirildi.' : 'Ürün pasife alındı.',
    product,
  };
}

// Kalıcı silme (hareket görmüş üründe DB ON DELETE RESTRICT devreye girer)
export async function deleteProduct(id: number): Promise<void> {
  const product = await Product.findByPk(id);

  if (!product) {
    throw new HttpError(404, 'Ürün bulunamadı.');
  }

  await product.destroy();
}
