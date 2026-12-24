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
    <v-dialog v-model="urunDialog" max-width="520">
      <v-card>
        <v-card-title>{{ duzenlenenId ? 'Ürünü Düzenle' : 'Yeni Ürün Tanımla' }}</v-card-title>
        <v-card-text>
          <v-alert v-if="modalHata" type="error" variant="tonal" class="mb-3">
            {{ modalHata }}
          </v-alert>

          <v-form @submit.prevent="urunKaydet">
            <v-text-field
              v-model="urunForm.sku"
              label="SKU Kodu (Benzersiz) *"
              placeholder="Örn: ELK-001"
              variant="outlined"
              density="compact"
              class="mb-3"
              required
            />
            <v-text-field
              v-model="urunForm.ad"
              label="Ürün Adı *"
              variant="outlined"
              density="compact"
              class="mb-3"
              required
            />
            <v-select
              v-model="urunForm.kategori_id"
              :items="kategoriler"
              item-title="ad"
              item-value="id"
              label="Kategori *"
              variant="outlined"
              density="compact"
              class="mb-3"
              required
            />
            <v-text-field
              v-model.number="urunForm.kritik_esik"
              label="Kritik Stok Eşiği *"
              type="number"
              min="0"
              variant="outlined"
              density="compact"
              required
            />
          </v-form>
        </v-card-text>
        <v-card-actions class="justify-end pa-4">
          <v-btn variant="text" @click="urunDialog = false">İptal</v-btn>
          <v-btn color="primary" :loading="kaydediliyor" @click="urunKaydet">
            Kaydet
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { api, getErrorMessage, type Kategori, type Urun } from '../services/api';

const aktifSekme = ref('urunler');
const kategoriler = ref<Kategori[]>([]);
const urunler = ref<Urun[]>([]);
const kaydediliyor = ref(false);

const bildirim = reactive<{ tip: 'success' | 'error' | 'warning'; mesaj: string }>({
  tip: 'success',
  mesaj: '',
});

const kategoriForm = reactive({
  ad: '',
  aciklama: '',
});

const urunDialog = ref(false);
const duzenlenenId = ref<number | null>(null);
const modalHata = ref('');

const urunForm = reactive({
  sku: '',
  ad: '',
  kategori_id: null as number | null,
  kritik_esik: 5,
});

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

async function verileriYukle() {
  const [katRes, urunRes] = await Promise.all([
    api.get<Kategori[]>('/kategoriler'),
    api.get<Urun[]>('/urunler'),
  ]);
  kategoriler.value = katRes.data;
  urunler.value = urunRes.data;
}

async function kategoriEkle() {
  if (!kategoriForm.ad.trim()) return;
  kaydediliyor.value = true;
  try {
    await api.post('/kategoriler', {
      ad: kategoriForm.ad,
      aciklama: kategoriForm.aciklama,
    });
    kategoriForm.ad = '';
    kategoriForm.aciklama = '';
    await verileriYukle();
    bildirimGoster('success', 'Kategori başarıyla eklendi.');
  } catch (err) {
    bildirimGoster('error', getErrorMessage(err));
  } finally {
    kaydediliyor.value = false;
  }
}

async function kategoriSil(kategori: Kategori) {
  try {
    await api.delete(`/kategoriler/${kategori.id}`);
    await verileriYukle();
    bildirimGoster('success', `"${kategori.ad}" kategorisi silindi.`);
  } catch (err) {
    bildirimGoster('error', getErrorMessage(err));
  }
}

function yeniUrunModalAc() {
  duzenlenenId.value = null;
  modalHata.value = '';
  urunForm.sku = '';
  urunForm.ad = '';
  urunForm.kategori_id = kategoriler.value[0]?.id ?? null;
  urunForm.kritik_esik = 5;
  urunDialog.value = true;
}

function urunDuzenleAc(urun: Urun) {
  duzenlenenId.value = urun.id;
  modalHata.value = '';
  urunForm.sku = urun.sku;
  urunForm.ad = urun.ad;
  urunForm.kategori_id = urun.kategori_id;
  urunForm.kritik_esik = urun.kritik_esik;
  urunDialog.value = true;
}

async function urunKaydet() {
  modalHata.value = '';
  kaydediliyor.value = true;
  try {
    if (duzenlenenId.value) {
      await api.put(`/urunler/${duzenlenenId.value}`, urunForm);
      bildirimGoster('success', 'Ürün güncellendi.');
    } else {
      await api.post('/urunler', urunForm);
      bildirimGoster('success', 'Yeni ürün eklendi.');
    }
    urunDialog.value = false;
    await verileriYukle();
  } catch (err) {
    modalHata.value = getErrorMessage(err);
  } finally {
    kaydediliyor.value = false;
  }
}

async function urunDurumDegistir(urun: Urun) {
  try {
    const res = await api.patch(`/urunler/${urun.id}/durum`, { aktif: !urun.aktif });
    await verileriYukle();
    bildirimGoster('success', res.data.message);
  } catch (err) {
    bildirimGoster('error', getErrorMessage(err));
  }
}

async function urunSil(urun: Urun) {
  try {
    await api.delete(`/urunler/${urun.id}`);
    await verileriYukle();
    bildirimGoster('success', `"${urun.ad}" kalıcı olarak silindi.`);
  } catch (err) {
    bildirimGoster('error', getErrorMessage(err));
  }
}

onMounted(verileriYukle);
</script>