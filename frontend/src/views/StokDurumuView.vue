<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-4 flex-wrap ga-2">
      <div>
        <h1 class="text-h5 font-weight-bold">Stok Durumu ve Raporlar</h1>
        <div class="text-body-2 text-medium-emphasis">
          Veri kaynağı: PostgreSQL <code>v_stok_durumu</code> VIEW
        </div>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" to="/hareketler">
        Yeni Stok Hareketi
      </v-btn>
    </div>

    <!-- Özet Kartları -->
    <v-row class="mb-4">
      <v-col cols="12" sm="4">
        <v-card variant="elevated">
          <v-card-text class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis">Listelenen Ürün</div>
              <div class="text-h4 font-weight-bold">{{ satirlar.length }}</div>
            </div>
            <v-icon icon="mdi-package-variant" size="36" color="primary" />
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card variant="elevated" :color="kritikSayisi > 0 ? 'red-lighten-5' : undefined">
          <v-card-text class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis">Kritik Seviyedeki Ürün</div>
              <div class="text-h4 font-weight-bold text-error">{{ kritikSayisi }}</div>
            </div>
            <v-icon icon="mdi-alert-circle" size="36" color="error" />
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card variant="elevated">
          <v-card-text class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis">Toplam Net Stok</div>
              <div class="text-h4 font-weight-bold text-success">{{ toplamNetStok }}</div>
            </div>
            <v-icon icon="mdi-counter" size="36" color="success" />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Filtreler -->
    <v-card class="mb-4">
      <v-card-text>
        <v-row align="center">
          <v-col cols="12" sm="4">
            <v-text-field
              v-model="arama"
              label="Ürün Adı veya SKU Ara"
              prepend-inner-icon="mdi-magnify"
              density="compact"
              clearable
              hide-details
              @update:model-value="verileriGetir"
            />
          </v-col>
          <v-col cols="12" sm="3">
            <v-select
              v-model="seciliKategori"
              :items="kategoriler"
              item-title="ad"
              item-value="id"
              label="Kategori Filtresi"
              density="compact"
              clearable
              hide-details
              @update:model-value="verileriGetir"
            />
          </v-col>
          <v-col cols="12" sm="3">
            <v-select
              v-model="seciliDurum"
              :items="durumSecenekleri"
              label="Stok Durumu"
              density="compact"
              clearable
              hide-details
              @update:model-value="verileriGetir"
            />
          </v-col>
          <v-col cols="12" sm="2">
            <v-checkbox
              v-model="pasifleriGoster"
              label="Pasifler"
              density="compact"
              hide-details
              @update:model-value="verileriGetir"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-alert v-if="hata" type="error" variant="tonal" class="mb-4">
      {{ hata }}
    </v-alert>

    <!-- Stok Tablosu -->
    <v-card>
      <v-data-table
        :headers="headers"
        :items="satirlar"
        :loading="yukleniyor"
        :row-props="satirStili"
        hover
        no-data-text="Kayıtlı ürün bulunamadı. Önce Ürünler sayfasından ürün ekleyin."
        @click:row="satiraTiklandi"
      >
        <template #item.sku="{ item }">
          <span class="font-weight-medium">{{ item.sku }}</span>
          <v-chip v-if="!item.aktif" size="x-small" color="grey" class="ml-2">Pasif</v-chip>
        </template>

        <template #item.mevcut_stok="{ item }">
          <span
            class="font-weight-bold text-body-1"
            :class="item.stok_durumu === 'KRITIK' ? 'text-error' : 'text-success'"
          >
            {{ item.mevcut_stok }}
          </span>
        </template>

        <template #item.stok_durumu="{ item }">
          <v-chip
            :color="item.stok_durumu === 'KRITIK' ? 'error' : 'success'"
            size="small"
            variant="flat"
            :prepend-icon="item.stok_durumu === 'KRITIK' ? 'mdi-alert' : 'mdi-check-circle'"
          >
            {{ item.stok_durumu }}
          </v-chip>
        </template>

        <template #item.islemler="{ item }">
          <div class="d-flex ga-1" @click.stop>
            <v-btn
              size="small"
              variant="tonal"
              color="primary"
              prepend-icon="mdi-card-text-outline"
              :to="`/urunler/${item.urun_id}`"
            >
              Kart
            </v-btn>
            <v-btn
              size="small"
              variant="tonal"
              color="secondary"
              prepend-icon="mdi-swap-horizontal"
              :disabled="!item.aktif"
              :to="`/hareketler?urun_id=${item.urun_id}`"
            >
              Hareket
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api, getErrorMessage, type Kategori, type StokDurumuRow } from '../services/api';

const router = useRouter();

const satirlar = ref<StokDurumuRow[]>([]);
const kategoriler = ref<Kategori[]>([]);
const yukleniyor = ref(false);
const hata = ref('');

const arama = ref('');
const seciliKategori = ref<number | null>(null);
const seciliDurum = ref<'KRITIK' | 'NORMAL' | null>(null);
const pasifleriGoster = ref(false);

const durumSecenekleri = [
  { title: 'Kritik Seviye (KRITIK)', value: 'KRITIK' },
  { title: 'Normal Seviye (NORMAL)', value: 'NORMAL' },
];

const headers = [
  { title: 'SKU', key: 'sku' },
  { title: 'Ürün Adı', key: 'urun_adi' },
  { title: 'Kategori', key: 'kategori_adi' },
  { title: 'Toplam Giriş', key: 'toplam_giris', align: 'end' as const },
  { title: 'Toplam Çıkış', key: 'toplam_cikis', align: 'end' as const },
  { title: 'Mevcut Stok', key: 'mevcut_stok', align: 'end' as const },
  { title: 'Kritik Eşik', key: 'kritik_esik', align: 'end' as const },
  { title: 'Durum', key: 'stok_durumu' },
  { title: 'İşlemler', key: 'islemler', sortable: false },
];

const kritikSayisi = computed(
  () => satirlar.value.filter((s) => s.stok_durumu === 'KRITIK').length
);

const toplamNetStok = computed(() =>
  satirlar.value.reduce((acc, s) => acc + s.mevcut_stok, 0)
);

function satirStili({ item }: { item: StokDurumuRow }) {
  return item.stok_durumu === 'KRITIK' ? { class: 'kritik-satir' } : {};
}

function satiraTiklandi(_event: Event, row: { item: StokDurumuRow }) {
  router.push(`/urunler/${row.item.urun_id}`);
}

async function kategorileriGetir() {
  const res = await api.get<Kategori[]>('/kategoriler');
  kategoriler.value = res.data;
}

async function verileriGetir() {
  yukleniyor.value = true;
  hata.value = '';
  try {
    const params: Record<string, string | number> = {};
    if (seciliKategori.value) params.kategori_id = seciliKategori.value;
    if (seciliDurum.value) params.durum = seciliDurum.value;
    if (arama.value?.trim()) params.arama = arama.value.trim();
    if (pasifleriGoster.value) params.sadece_aktif = 'false';

    const res = await api.get<StokDurumuRow[]>('/stok-durumu', { params });
    satirlar.value = res.data;
  } catch (err) {
    hata.value = getErrorMessage(err);
  } finally {
    yukleniyor.value = false;
  }
}

onMounted(async () => {
  await kategorileriGetir();
  await verileriGetir();
});
</script>

<style scoped>
:deep(.kritik-satir) {
  background-color: #fef2f2 !important;
  cursor: pointer;
}
:deep(tbody tr) {
  cursor: pointer;
}
</style>