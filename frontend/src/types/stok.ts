export type StokDurumu = 'KRITIK' | 'NORMAL';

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

export interface StokDurumuFiltre {
  kategori_id?: number;
  durum?: StokDurumu;
  arama?: string;
  sadece_aktif?: 'false';
}
