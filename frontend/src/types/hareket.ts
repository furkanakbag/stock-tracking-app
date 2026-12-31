export type HareketTipi = 'GIRIS' | 'CIKIS';

export interface StokHareketi {
  id: number;
  urun_id: number;
  hareket_tipi: HareketTipi;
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

export interface HareketPayload {
  urun_id: number;
  hareket_tipi: HareketTipi;
  miktar: number;
  aciklama: string;
}
