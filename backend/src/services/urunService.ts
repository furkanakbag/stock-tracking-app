import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';
import { Kategori, StokHareketi, Urun } from '../models';
import { HttpError } from '../utils/HttpError';
import type { StokDurumuRow, UrunInput } from '../types';

const kategoriInclude = { model: Kategori, as: 'kategori', attributes: ['id', 'ad'] };

export async function urunleriListele() {
  return Urun.findAll({
    include: [kategoriInclude],
    order: [['id', 'DESC']],
  });
}

// Tek ürün kartı: temel bilgi + v_stok_durumu özeti + kronolojik hareket geçmişi
export async function urunDetayGetir(id: number) {
  if (Number.isNaN(id)) {
    throw new HttpError(400, 'Geçersiz ürün ID.');
  }

  const urun = await Urun.findByPk(id, { include: [kategoriInclude] });

  if (!urun) {
    throw new HttpError(404, 'Ürün bulunamadı.');
  }

  const [ozet] = await sequelize.query<StokDurumuRow>(
    'SELECT * FROM v_stok_durumu WHERE urun_id = :urunId',
    {
      replacements: { urunId: id },
      type: QueryTypes.SELECT,
    }
  );

  const hareketler = await StokHareketi.findAll({
    where: { urun_id: id },
    order: [['created_at', 'DESC'], ['id', 'DESC']],
  });

  return { urun, ozet: ozet || null, hareketler };
}

export async function urunOlustur(input: UrunInput) {
  const { sku, ad, kategori_id, kritik_esik } = input;

  if (!sku || !String(sku).trim()) {
    throw new HttpError(400, 'SKU kodu zorunludur.');
  }
  if (!ad || !String(ad).trim()) {
    throw new HttpError(400, 'Ürün adı zorunludur.');
  }
  if (!kategori_id) {
    throw new HttpError(400, 'Kategori seçimi zorunludur.');
  }

  const kategori = await Kategori.findByPk(Number(kategori_id));
  if (!kategori) {
    throw new HttpError(400, 'Seçilen kategori bulunamadı.');
  }

  const esik = Number(kritik_esik ?? 5);
  if (!Number.isInteger(esik) || esik < 0) {
    throw new HttpError(400, 'Kritik stok eşiği 0 veya pozitif bir tam sayı olmalıdır.');
  }

  const urun = await Urun.create({
    sku: String(sku).trim().toUpperCase(),
    ad: String(ad).trim(),
    kategori_id: Number(kategori_id),
    kritik_esik: esik,
  });

  return Urun.findByPk(urun.id, { include: [kategoriInclude] });
}

export async function urunGuncelle(id: number, input: UrunInput) {
  const urun = await Urun.findByPk(id);
  if (!urun) {
    throw new HttpError(404, 'Ürün bulunamadı.');
  }

  const { sku, ad, kategori_id, kritik_esik } = input;

  if (!sku || !String(sku).trim() || !ad || !String(ad).trim() || !kategori_id) {
    throw new HttpError(400, 'SKU, ürün adı ve kategori alanları zorunludur.');
  }

  const esik = Number(kritik_esik ?? 0);
  if (!Number.isInteger(esik) || esik < 0) {
    throw new HttpError(400, 'Kritik eşik 0 veya daha büyük tam sayı olmalıdır.');
  }

  await urun.update({
    sku: String(sku).trim().toUpperCase(),
    ad: String(ad).trim(),
    kategori_id: Number(kategori_id),
    kritik_esik: esik,
  });

  return Urun.findByPk(id, { include: [kategoriInclude] });
}

// Yumuşak pasifleştirme / aktifleştirme
export async function urunDurumDegistir(id: number, aktif: unknown) {
  if (typeof aktif !== 'boolean') {
    throw new HttpError(400, 'aktif alanı boolean olmalıdır.');
  }

  const urun = await Urun.findByPk(id);
  if (!urun) {
    throw new HttpError(404, 'Ürün bulunamadı.');
  }

  await urun.update({ aktif });
  return {
    message: aktif ? 'Ürün tekrar aktifleştirildi.' : 'Ürün pasife alındı.',
    urun,
  };
}

// Kalıcı silme (hareket görmüş üründe DB ON DELETE RESTRICT devreye girer)
export async function urunSil(id: number): Promise<void> {
  const urun = await Urun.findByPk(id);

  if (!urun) {
    throw new HttpError(404, 'Ürün bulunamadı.');
  }

  await urun.destroy();
}
