import { type StokHareketi } from './hareket';
import { type StokDurumuRow } from './stok';

export interface Urun {
  id: number;
  sku: string;
  ad: string;
  kategori_id: number;
  kritik_esik: number;
  aktif: boolean;
  kategori?: {
    id: number;
    ad: string;
  };
}

export interface UrunPayload {
  sku: string;
  ad: string;
  kategori_id: number | null;
  kritik_esik: number;
}

export interface UrunDurumResponse {
  message: string;
  urun: Urun;
}

export interface UrunDetayResponse {
  urun: Urun;
  ozet: StokDurumuRow | null;
  hareketler: StokHareketi[];
}
