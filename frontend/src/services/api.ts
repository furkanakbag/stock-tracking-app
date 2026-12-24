import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Kategori {
  id: number;
  ad: string;
  aciklama: string | null;
}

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
  stok_durumu: 'KRITIK' | 'NORMAL';
}

export interface StokHareketi {
  id: number;
  urun_id: number;
  hareket_tipi: 'GIRIS' | 'CIKIS';
  miktar: number;
  aciklama: string | null;
  created_at: string;
  urun?: {
    id: number;
    sku: string;
    ad: string;
    aktif: boolean;
    kategori?: {
      id: number;
      ad: string;
    };
  };
}

export interface UrunDetayResponse {
  urun: Urun;
  ozet: StokDurumuRow | null;
  hareketler: StokHareketi[];
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message || 'İstek sırasında hata oluştu.';
  }
  return 'Beklenmeyen bir hata oluştu.';
}