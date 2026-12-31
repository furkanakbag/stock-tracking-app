import { Category } from '../models';
import { HttpError } from '../utils/HttpError';
import type { CategoryInput } from '../types';

export async function listCategories() {
  return Category.findAll({
    order: [['name', 'ASC']],
  });
}

export async function createCategory(input: CategoryInput) {
  const { name, description } = input;

  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new HttpError(400, 'Kategori adı zorunludur.');
  }

  return Category.create({
    name: name.trim(),
    description: description?.trim() || null,
  });
}

// Ürüne bağlı kategoride DB ForeignKeyConstraintError döner
export async function deleteCategory(id: number): Promise<void> {
  const category = await Category.findByPk(id);

  if (!category) {
    throw new HttpError(404, 'Kategori bulunamadı.');
  }

  await category.destroy();
}
