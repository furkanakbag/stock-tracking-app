<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-4 flex-wrap ga-2">
      <h1 class="text-h5 font-weight-bold">Stok Hareketleri (Giriş / Çıkış)</h1>
      <v-btn variant="tonal" color="primary" prepend-icon="mdi-chart-box-outline" to="/stok-durumu">
        Stok Durumu Raporuna Git
      </v-btn>
    </div>

    <!-- Yeni Hareket Formu -->
    <v-card class="mb-6">
      <v-card-title>Yeni Stok Hareketi İşle</v-card-title>
      <v-card-text>
        <v-alert v-if="hata" type="error" variant="tonal" closable class="mb-4" @click:close="hata = ''">
          {{ hata }}
        </v-alert>
        <v-alert v-if="basari" type="success" variant="tonal" closable class="mb-4" @click:close="basari = ''">
          {{ basari }}
        </v-alert>

        <v-form @submit.prevent="hareketKaydet">
          <v-row>
            <v-col cols="12" md="4">
              <v-select
                v-model="form.urun_id"
                :items="aktifUrunSecenekleri"
                item-title="etiket"
                item-value="id"
                label="Ürün Seçin *"
                variant="outlined"
                density="compact"
                no-data-text="Aktif ürün bulunamadı"
                required
              />
            </v-col>

            <v-col cols="12" md="3">
              <v-select
                v-model="form.hareket_tipi"
                :items="hareketTipleri"
                label="Hareket Tipi *"
                variant="outlined"
                density="compact"
                required
              />
            </v-col>

            <v-col cols="12" md="2">
              <v-text-field
                v-model.number="form.miktar"
                label="Miktar *"
                type="number"
                min="1"
                variant="outlined"
                density="compact"
                required
              />
            </v-col>

            <v-col cols="12" md="3">
              <v-text-field
                v-model="form.aciklama"
                label="Açıklama"
                placeholder="Örn: Açılış stoğu / Sipariş sevkiyatı"
                variant="outlined"
                density="compact"
              />
            </v-col>
          </v-row>

          <div class="d-flex justify-end">
            <v-btn
              type="submit"
              :color="form.hareket_tipi === 'GIRIS' ? 'success' : 'error'"
              :prepend-icon="form.hareket_tipi === 'GIRIS' ? 'mdi-arrow-down-bold' : 'mdi-arrow-up-bold'"
              :loading="kaydediliyor"
            >
              {{ form.hareket_tipi === 'GIRIS' ? 'Mal Kabul (GİRİŞ) Kaydet' : 'Stok Çıkışı (ÇIKIŞ) Kaydet' }}
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>

    <!-- Son Hareketler Tablosu -->
    <v-card>
      <v-card-title>Son Stok Hareketleri (Denetim İzi)</v-card-title>
      <v-data-table
        :headers="headers"
        :items="hareketler"
        :loading="yukleniyor"
        no-data-text="Henüz stok hareketi kaydedilmemiş."
      >
        <template #item.created_at="{ item }">
          {{ tarihFormatla(item.created_at) }}
        </template>

        <template #item.urun="{ item }">
          <router-link
            v-if="item.urun"
            :to="`/urunler/${item.urun.id}`"
            class="text-decoration-none font-weight-medium text-primary"
          >
            {{ item.urun.sku }} - {{ item.urun.ad }}
          </router-link>
        </template>

        <template #item.kategori="{ item }">
          {{ item.urun?.kategori?.ad || '-' }}
        </template>

        <template #item.hareket_tipi="{ item }">
          <v-chip
            :color="item.hareket_tipi === 'GIRIS' ? 'success' : 'error'"
            size="small"
            variant="flat"
          >
            {{ item.hareket_tipi }}
          </v-chip>
        </template>

        <template #item.miktar="{ item }">
          <span
            class="font-weight-bold"
            :class="item.hareket_tipi === 'GIRIS' ? 'text-success' : 'text-error'"
          >
            {{ item.hareket_tipi === 'GIRIS' ? '+' : '-' }}{{ item.miktar }}
          </span>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import { api, getErrorMessage, type StokHareketi, type Urun } from '../services/api';

const route = useRoute();

const urunler = ref<Urun[]>([]);
const hareketler = ref<StokHareketi[]>([]);
const yukleniyor = ref(false);
const kaydediliyor = ref(false);
const hata = ref('');
const basari = ref('');

const form = reactive({
  urun_id: null as number | null,
  hareket_tipi: 'GIRIS' as 'GIRIS' | 'CIKIS',
  miktar: 1,
  aciklama: '',
});

const hareketTipleri = [
  { title: 'GİRİŞ (Mal Kabul)', value: 'GIRIS' },
  { title: 'ÇIKIŞ (Sevkiyat / Kullanım)', value: 'CIKIS' },
];

const headers = [
  { title: 'Tarih / Saat', key: 'created_at' },
  { title: 'Ürün', key: 'urun' },
  { title: 'Kategori', key: 'kategori' },
  { title: 'Tip', key: 'hareket_tipi' },
  { title: 'Miktar', key: 'miktar', align: 'end' as const },
  { title: 'Açıklama', key: 'aciklama' },
];

const aktifUrunSecenekleri = computed(() =>
  urunler.value
    .filter((u) => u.aktif)
    .map((u) => ({
      id: u.id,
      etiket: `${u.sku} - ${u.ad} (${u.kategori?.ad || ''})`,
    }))
);

function tarihFormatla(iso: string): string {
  return new Date(iso).toLocaleString('tr-TR');
}

async function verileriYukle() {
  yukleniyor.value = true;
  try {
    const [urunRes, hareketRes] = await Promise.all([
      api.get<Urun[]>('/urunler'),
      api.get<StokHareketi[]>('/hareketler'),
    ]);
    urunler.value = urunRes.data;
    hareketler.value = hareketRes.data;

    const queryUrunId = Number(route.query.urun_id);
    if (queryUrunId && aktifUrunSecenekleri.value.some((u) => u.id === queryUrunId)) {
      form.urun_id = queryUrunId;
    }
  } finally {
    yukleniyor.value = false;
  }
}

async function hareketKaydet() {
  hata.value = '';
  basari.value = '';

  if (!form.urun_id) {
    hata.value = 'Lütfen bir ürün seçin.';
    return;
  }

  kaydediliyor.value = true;
  try {
    await api.post('/hareketler', {
      urun_id: form.urun_id,
      hareket_tipi: form.hareket_tipi,
      miktar: form.miktar,
      aciklama: form.aciklama,
    });
    basari.value = `${form.hareket_tipi} hareketi (${form.miktar} adet) başarıyla kaydedildi.`;
    form.miktar = 1;
    form.aciklama = '';
    const hareketRes = await api.get<StokHareketi[]>('/hareketler');
    hareketler.value = hareketRes.data;
  } catch (err) {
    hata.value = getErrorMessage(err);
  } finally {
    kaydediliyor.value = false;
  }
}

onMounted(verileriYukle);
</script>