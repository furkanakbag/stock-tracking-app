import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

export const sequelize = new Sequelize(
  process.env.DB_NAME || 'stok_takip_db',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASS || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    logging: false,
  }
);

export async function initDatabase(): Promise<void> {
  await sequelize.authenticate();
  console.log('PostgreSQL bağlantısı başarılı.');

  // Tabloları oluştur (mevcut tabloları korur)
  await sequelize.sync();

  // Veritabanı düzeyinde pozitif miktar ve negatif olmayan eşik kısıtları
  await sequelize.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_t_stok_hareketleri_miktar_pozitif'
      ) THEN
        ALTER TABLE t_stok_hareketleri
        ADD CONSTRAINT chk_t_stok_hareketleri_miktar_pozitif CHECK (miktar > 0);
      END IF;

      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_t_urunler_kritik_esik_sifir_ve_ustu'
      ) THEN
        ALTER TABLE t_urunler
        ADD CONSTRAINT chk_t_urunler_kritik_esik_sifir_ve_ustu CHECK (kritik_esik >= 0);
      END IF;
    END $$;
  `);

  // v_stok_durumu VIEW'ini oluştur / güncelle
  await sequelize.query(`
    CREATE OR REPLACE VIEW v_stok_durumu AS
    SELECT
      u.id AS urun_id,
      u.sku,
      u.ad AS urun_adi,
      u.kategori_id,
      k.ad AS kategori_adi,
      u.kritik_esik,
      u.aktif,
      COALESCE(SUM(CASE WHEN sh.hareket_tipi = 'GIRIS' THEN sh.miktar ELSE 0 END), 0)::INTEGER AS toplam_giris,
      COALESCE(SUM(CASE WHEN sh.hareket_tipi = 'CIKIS' THEN sh.miktar ELSE 0 END), 0)::INTEGER AS toplam_cikis,
      (
        COALESCE(SUM(CASE WHEN sh.hareket_tipi = 'GIRIS' THEN sh.miktar ELSE 0 END), 0) -
        COALESCE(SUM(CASE WHEN sh.hareket_tipi = 'CIKIS' THEN sh.miktar ELSE 0 END), 0)
      )::INTEGER AS mevcut_stok,
      CASE
        WHEN (
          COALESCE(SUM(CASE WHEN sh.hareket_tipi = 'GIRIS' THEN sh.miktar ELSE 0 END), 0) -
          COALESCE(SUM(CASE WHEN sh.hareket_tipi = 'CIKIS' THEN sh.miktar ELSE 0 END), 0)
        ) <= u.kritik_esik THEN 'KRITIK'
        ELSE 'NORMAL'
      END AS stok_durumu
    FROM t_urunler u
    INNER JOIN t_kategoriler k ON k.id = u.kategori_id
    LEFT JOIN t_stok_hareketleri sh ON sh.urun_id = u.id
    GROUP BY u.id, u.sku, u.ad, u.kategori_id, k.ad, u.kritik_esik, u.aktif;
  `);

  console.log('Tablolar, kısıtlar ve v_stok_durumu VIEW hazır.');
}