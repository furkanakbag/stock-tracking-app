import { Kategori } from '../models';
import { HttpError } from '../utils/HttpError';
import type { KategoriInput } from '../types';

export async function kategorileriListele() {
  return Kategori.findAll({
    order: [['ad', 'ASC']],
  });
}

export async function kategoriOlustur(input: KategoriInput) {
  const { ad, aciklama } = input;

  if (!ad || typeof ad !== 'string' || !ad.trim()) {
    throw new HttpError(400, 'Kategori adı zorunludur.');
  }

  return Kategori.create({
    ad: ad.trim(),
    aciklama: aciklama?.trim() || null,
  });
}

// Ürüne bağlı kategoride DB ForeignKeyConstraintError döner
export async function kategoriSil(id: number): Promise<void> {
  const kategori = await Kategori.findByPk(id);

  if (!kategori) {
    throw new HttpError(404, 'Kategori bulunamadı.');
  }

  await kategori.destroy();
}
