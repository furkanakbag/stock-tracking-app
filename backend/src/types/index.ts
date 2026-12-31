export type HareketTipi = 'GIRIS' | 'CIKIS';

export type StokDurumu = 'KRITIK' | 'NORMAL';

// İstek gövdeleri: alanlar servis katmanında doğrulandığı için "unknown" tutulur
export interface KategoriInput {
  ad?: unknown;
  aciklama?: string;
}

export interface UrunInput {
  sku?: unknown;
  ad?: unknown;
  kategori_id?: unknown;
  kritik_esik?: unknown;
}

export interface HareketInput {
  urun_id?: unknown;
  hareket_tipi?: unknown;
  miktar?: unknown;
  aciklama?: unknown;
}

// Sorgu (query string) filtreleri
export interface HareketFiltresi {
  urun_id?: unknown;
  hareket_tipi?: unknown;
}

export interface StokDurumuFiltresi {
  kategori_id?: unknown;
  durum?: unknown;
  sadece_aktif?: unknown;
  arama?: unknown;
}

// v_stok_durumu VIEW satırı
export interface StokDurumuRow {
  urun_id: number;
  sku: string;
  urun_adi: string;
  kategori_id: number;
  kategori_adi: string;
  kritik_esik: number;
  aktif: boolean;
  toplam_giris: number;
  toplam_cikis: number;
  mevcut_stok: number;
  stok_durumu: StokDurumu;
}

export interface SequelizeLikeError {
  name?: string;
  parent?: { code?: string };
  original?: { code?: string };
  errors?: Array<{ path?: string; message?: string }>;
}
