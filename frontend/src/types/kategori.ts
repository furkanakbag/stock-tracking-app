export interface Kategori {
  id: number;
  ad: string;
  aciklama: string | null;
}

export interface KategoriPayload {
  ad: string;
  aciklama: string;
}
