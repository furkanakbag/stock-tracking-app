<template>
  <div>
    <h1 class="text-h5 font-weight-bold mb-4">Ürün ve Kategori Yönetimi</h1>

    <v-alert
      v-if="bildirim.mesaj"
      :type="bildirim.tip"
      variant="tonal"
      closable
      class="mb-4"
      @click:close="bildirim.mesaj = ''"
    >
      {{ bildirim.mesaj }}
    </v-alert>

    <v-tabs v-model="aktifSekme" color="primary" class="mb-4">
      <v-tab value="urunler" prepend-icon="mdi-package-variant-closed">Ürünler</v-tab>
      <v-tab value="kategoriler" prepend-icon="mdi-shape-outline">Kategoriler</v-tab>
    </v-tabs>

    <v-window v-model="aktifSekme">
      <!-- ÜRÜNLER SEKMESİ -->
      <v-window-item value="urunler">
        <v-card>
          <v-card-title class="d-flex align-center justify-space-between flex-wrap ga-2">
            <span>Tanımlı Ürünler</span>
            <v-btn
              color="primary"
              prepend-icon="mdi-plus"
              :disabled="kategoriler.length === 0"
              @click="yeniUrunModalAc"
            >
              Yeni Ürün Ekle
            </v-btn>
          </v-card-title>

          <v-alert
            v-if="kategoriler.length === 0"
            type="info"
            variant="tonal"
            class="mx-4 mb-2"
          >
            Ürün eklemeden önce "Kategoriler" sekmesinden en az bir kategori oluşturun.
          </v-alert>

          <v-data-table
            :headers="urunHeaders"
            :items="urunler"
            no-data-text="Henüz ürün tanımlanmamış."
          >
            <template #item.kategori="{ item }">
              {{ item.kategori?.ad || '-' }}
            </template>

            <template #item.aktif="{ item }">
              <v-chip :color="item.aktif ? 'success' : 'grey'" size="small" variant="flat">
                {{ item.aktif ? 'Aktif' : 'Pasif' }}
              </v-chip>
            </template>

            <template #item.islemler="{ item }">
              <div class="d-flex ga-1">
                <v-btn
                  size="small"
                  variant="text"
                  color="primary"
                  icon="mdi-eye"
                  title="Ürün Kartı"
                  :to="`/urunler/${item.id}`"
                />
                <v-btn
                  size="small"
                  variant="text"
                  color="secondary"
                  icon="mdi-pencil"
                  title="Düzenle"
                  @click="urunDuzenleAc(item)"
                />
                <v-btn
                  size="small"
                  variant="text"
                  :color="item.aktif ? 'warning' : 'success'"
                  :icon="item.aktif ? 'mdi-archive-arrow-down' : 'mdi-archive-arrow-up'"
                  :title="item.aktif ? 'Pasife Al (Yumuşak Silme)' : 'Aktifleştir'"
                  @click="urunDurumDegistir(item)"
                />
                <v-btn
                  size="small"
                  variant="text"
                  color="error"
                  icon="mdi-delete"
                  title="Kalıcı Sil"
                  @click="urunSil(item)"
                />
              </div>
            </template>
          </v-data-table>
        </v-card>
      </v-window-item>

      <!-- KATEGORİLER SEKMESİ -->
      <v-window-item value="kategoriler">
        <v-row>
          <v-col cols="12" md="4">
            <v-card>
              <v-card-title>Yeni Kategori Ekle</v-card-title>
              <v-card-text>
                <v-form @submit.prevent="kategoriEkle">
                  <v-text-field
                    v-model="kategoriForm.ad"
                    label="Kategori Adı *"
                    variant="outlined"
                    density="compact"
                    class="mb-3"
                    required
                  />
                  <v-textarea
                    v-model="kategoriForm.aciklama"
                    label="Açıklama (İsteğe Bağlı)"
                    variant="outlined"
                    density="compact"
                    rows="3"
                    class="mb-3"
                  />
                  <v-btn type="submit" color="primary" block :loading="kaydediliyor">
                    Kategori Kaydet
                  </v-btn>
                </v-form>
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" md="8">
            <v-card>
              <v-card-title>Mevcut Kategoriler</v-card-title>
              <v-data-table
                :headers="kategoriHeaders"
                :items="kategoriler"
                no-data-text="Henüz kategori eklenmemiş."
              >
                <template #item.islemler="{ item }">
                  <v-btn
                    size="small"
                    variant="text"
                    color="error"
                    icon="mdi-delete"
                    title="Kategoriyi Sil"
                    @click="kategoriSil(item)"
                  />
                </template>
              </v-data-table>
            </v-card>
          </v-col>
        </v-row>
      </v-window-item>
    </v-window>

    <!-- Ürün Ekle / Düzenle Dialog -->
    <UrunFormDialog
      v-model="urunDialog"
      :urun="duzenlenenUrun"
      :kategoriler="kategoriler"
      :hata="modalHata"
      :kaydediliyor="kaydediliyor"
      @kaydet="urunKaydet"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import UrunFormDialog from '../components/UrunFormDialog.vue';
import { useAsyncAction } from '../composables/useAsyncAction';
import * as kategoriService from '../services/kategoriService';
import * as urunService from '../services/urunService';
import { type Kategori, type Urun, type UrunPayload } from '../types';

const aktifSekme = ref('urunler');
const kategoriler = ref<Kategori[]>([]);
const urunler = ref<Urun[]>([]);

// Kategori ekleme ve ürün kaydetme ortak "kaydediliyor" durumunu paylaşır
const { yukleniyor: kaydediliyor, hata: modalHata, calistir: kaydet } = useAsyncAction();
const { calistir: satirIslemi } = useAsyncAction();

const bildirim = reactive<{ tip: 'success' | 'error' | 'warning'; mesaj: string }>({
  tip: 'success',
  mesaj: '',
});

const kategoriForm = reactive({
  ad: '',
  aciklama: '',
});

const urunDialog = ref(false);
const duzenlenenUrun = ref<Urun | null>(null);

const urunHeaders = [
  { title: 'SKU', key: 'sku' },
  { title: 'Ürün Adı', key: 'ad' },
  { title: 'Kategori', key: 'kategori' },
  { title: 'Kritik Eşik', key: 'kritik_esik', align: 'end' as const },
  { title: 'Durum', key: 'aktif' },
  { title: 'İşlemler', key: 'islemler', sortable: false },
];

const kategoriHeaders = [
  { title: 'ID', key: 'id' },
  { title: 'Kategori Adı', key: 'ad' },
  { title: 'Açıklama', key: 'aciklama' },
  { title: 'Sil', key: 'islemler', sortable: false, align: 'end' as const },
];

function bildirimGoster(tip: 'success' | 'error' | 'warning', mesaj: string) {
  bildirim.tip = tip;
  bildirim.mesaj = mesaj;
}

function hataBildir(mesaj: string) {
  bildirimGoster('error', mesaj);
}

async function verileriYukle() {
  const [katListesi, urunListesi] = await Promise.all([
    kategoriService.kategorileriGetir(),
    urunService.urunleriGetir(),
  ]);
  kategoriler.value = katListesi;
  urunler.value = urunListesi;
}

async function kategoriEkle() {
  if (!kategoriForm.ad.trim()) return;
  await kaydet(async () => {
    await kategoriService.kategoriEkle({
      ad: kategoriForm.ad,
      aciklama: kategoriForm.aciklama,
    });
    kategoriForm.ad = '';
    kategoriForm.aciklama = '';
    await verileriYukle();
    bildirimGoster('success', 'Kategori başarıyla eklendi.');
  }, hataBildir);
}

async function kategoriSil(kategori: Kategori) {
  await satirIslemi(async () => {
    await kategoriService.kategoriSil(kategori.id);
    await verileriYukle();
    bildirimGoster('success', `"${kategori.ad}" kategorisi silindi.`);
  }, hataBildir);
}

function yeniUrunModalAc() {
  duzenlenenUrun.value = null;
  modalHata.value = '';
  urunDialog.value = true;
}

function urunDuzenleAc(urun: Urun) {
  duzenlenenUrun.value = urun;
  modalHata.value = '';
  urunDialog.value = true;
}

async function urunKaydet(payload: UrunPayload) {
  // Hata mesajı dialog içinde (modalHata) gösterilir
  await kaydet(async () => {
    if (duzenlenenUrun.value) {
      await urunService.urunGuncelle(duzenlenenUrun.value.id, payload);
      bildirimGoster('success', 'Ürün güncellendi.');
    } else {
      await urunService.urunEkle(payload);
      bildirimGoster('success', 'Yeni ürün eklendi.');
    }
    urunDialog.value = false;
    await verileriYukle();
  });
}

async function urunDurumDegistir(urun: Urun) {
  await satirIslemi(async () => {
    const sonuc = await urunService.urunDurumGuncelle(urun.id, !urun.aktif);
    await verileriYukle();
    bildirimGoster('success', sonuc.message);
  }, hataBildir);
}

async function urunSil(urun: Urun) {
  await satirIslemi(async () => {
    await urunService.urunSil(urun.id);
    await verileriYukle();
    bildirimGoster('success', `"${urun.ad}" kalıcı olarak silindi.`);
  }, hataBildir);
}

onMounted(verileriYukle);
</script>