# Stok Takip ve Envanter Yönetimi Sistemi

PostgreSQL, Express.js, TypeScript, Sequelize, Vue 3 ve Vuetify 3 kullanılarak geliştirilmiş tam yığın (full-stack) stok takip uygulaması.

## Özellikler

- **Stok Durumu ve Raporlar (`/stok-durumu`):** Verileri doğrudan PostgreSQL `v_stok_durumu` VIEW'inden çeker; kategori, arama, aktif/pasif ve kritik stok filtrelemesi sunar. Kritik eşik altındaki ürünler görsel olarak ayrıştırılır.
- **Ürün ve Kategori Yönetimi (`/urunler`):** `UNIQUE` SKU ve `FOREIGN KEY (ON DELETE RESTRICT)` kısıtlarıyla kategori ve ürün tanımlama, düzenleme ve hareket görmüş ürünler için yumuşak pasifleştirme (soft delete).
- **Stok Hareketleri (`/hareketler`):** Mal kabul (`GIRIS`) ve çıkış (`CIKIS`) kayıtlarını denetim iziyle (audit log) tutar. Çıkış işlemlerinde PostgreSQL `transaction` ve `FOR UPDATE` satır kilidi ile yetersiz stok kontrolü yapar; stok yetersizse işlemi geri alır (`ROLLBACK`).
- **Ürün Kartı ve Hareket Detayı (`/urunler/:id`):** Seçili ürünün temel bilgilerini, anlık `v_stok_durumu` özetini ve kronolojik giriş/çıkış geçmişini listeler.

## Teknoloji Yığını

- **Veritabanı:** PostgreSQL (Tablolar, `CHECK` / `UNIQUE` / `FOREIGN KEY` kısıtları ve `v_stok_durumu` VIEW)
- **Backend:** Node.js, Express, TypeScript, Sequelize ORM
- **Frontend:** Vue 3, TypeScript, Vuetify 3, Vue Router, Axios, Vite

## Proje Yapısı

```text
stok-takip-projesi/
├── backend/              # Express + TypeScript + Sequelize API (Port: 3000)
│   └── src/
│       ├── app.ts        # Express uygulaması (middleware ve route kaydı)
│       ├── server.ts     # Veritabanını hazırlar ve sunucuyu başlatır
│       ├── config/       # PostgreSQL bağlantısı ve VIEW oluşturma
│       ├── routes/       # REST API uç noktaları
│       ├── controllers/  # İstek / yanıt yönetimi
│       ├── services/     # İş kuralları, doğrulama ve sorgular
│       ├── models/       # Kategori, Urun, StokHareketi modelleri
│       ├── middleware/   # 404 ve hata yakalama
│       ├── types/
│       └── utils/
└── frontend/             # Vue 3 + Vuetify 3 arayüzü (Port: 5173)
    └── src/
        ├── views/        # Sayfalar
        ├── components/   # Tekrar kullanılabilir arayüz parçaları
        ├── composables/  # Ortak Vue mantığı
        ├── services/     # Domain bazlı API çağrıları
        ├── types/
        ├── utils/
        ├── router/
        └── plugins/
```

İstek akışı (backend): `routes → controllers → services → models`

## Kurulum ve Çalıştırma

### Ön Gereksinimler
- Node.js (v18+)
- PostgreSQL

### 1. Veritabanını Oluşturun
PostgreSQL üzerinde boş bir veritabanı oluşturun (tablolar, kısıtlar ve `v_stok_durumu` VIEW'i backend ilk çalıştığında otomatik oluşturulur):

```sql
CREATE DATABASE stok_takip_db;
```

### 2. Backend Kurulumu
```bash
cd backend
npm install
```

`backend/.env.example` dosyasını kopyalayarak `backend/.env` dosyasını oluşturun ve kendi PostgreSQL bilgilerinizi girin:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=stok_takip_db
DB_USER=postgres
DB_PASS=sifreniz
```

Backend sunucusunu başlatın:
```bash
npm run dev
```

### 3. Frontend Kurulumu
Yeni bir terminalde:
```bash
cd frontend
npm install
npm run dev
```

Uygulamaya tarayıcıdan `http://localhost:5173` adresinden erişebilirsiniz.