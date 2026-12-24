<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-4 flex-wrap ga-2">
      <v-btn variant="text" prepend-icon="mdi-arrow-left" to="/stok-durumu">
        Stok Durumuna Dön
      </v-btn>
      <v-btn
        v-if="detay?.urun.aktif"
        color="primary"
        prepend-icon="mdi-swap-horizontal"
        :to="`/hareketler?urun_id=${detay.urun.id}`"
      >
        Bu Ürün İçin Hareket Ekle
      </v-btn>
    </div>

    <v-progress-linear v-if="yukleniyor" indeterminate color="primary" class="mb-4" />
    <v-alert v-if="hata" type="error" variant="tonal" class="mb-4">{{ hata }}</v-alert>

    <template v-if="detay">
      <!-- Ürün Temel Bilgileri -->
      <v-card class="mb-4">
        <v-card-text class="d-flex align-center justify-space-between flex-wrap ga-4">
          <div>
            <div class="text-overline text-medium-emphasis">
              {{ detay.urun.kategori?.ad }} • SKU: {{ detay.urun.sku }}
            </div>
            <h1 class="text-h5 font-weight-bold">{{ detay.urun.ad }}</h1>
            <div class="text-body-2 text-medium-emphasis mt-1">
              Kritik Stok Eşiği: <strong>{{ detay.urun.kritik_esik }}</strong> adet
            </div>
          </div>

          <div class="d-flex ga-2 align-center">
            <v-chip :color="detay.urun.aktif ? 'success' : 'grey'" variant="tonal">
              {{ detay.urun.aktif ? 'Aktif Ürün' : 'Pasif Ürün' }}
            </v-chip>
            <v-chip
              v-if="detay.ozet"
              :color="detay.ozet.stok_durumu === 'KRITIK' ? 'error' : 'success'"
              variant="flat"
              size="large"
            >
              {{ detay.ozet.stok_durumu }}
            </v-chip>
          </div>
        </v-card-text>
      </v-card>

      <!-- Anlık VIEW Özeti -->
      <v-row v-if="detay.ozet" class="mb-4">
        <v-col cols="12" sm="4">
          <v-card>
            <v-card-text>
              <div class="text-caption text-medium-emphasis">Toplam Giriş</div>
              <div class="text-h4 font-weight-bold text-success">
                +{{ detay.ozet.toplam_giris }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card>
            <v-card-text>
              <div class="text-caption text-medium-emphasis">Toplam Çıkış</div>
              <div class="text-h4 font-weight-bold text-error">
                -{{ detay.ozet.toplam_cikis }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card :color="detay.ozet.stok_durumu === 'KRITIK' ? 'red-lighten-5' : undefined">
            <v-card-text>
              <div class="text-caption text-medium-emphasis">Mevcut Net Stok</div>
              <div
                class="text-h4 font-weight-bold"
                :class="detay.ozet.stok_durumu === 'KRITIK' ? 'text-error' : 'text-primary'"
              >
                {{ detay.ozet.mevcut_stok }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Ürüne Ait Hareket Geçmişi -->
      <v-card>
        <v-card-title>Kronolojik Hareket Geçmişi</v-card-title>
        <v-data-table
          :headers="headers"
          :items="detay.hareketler"
          no-data-text="Bu ürün için henüz giriş veya çıkış hareketi yapılmamış."
        >
          <template #item.created_at="{ item }">
            {{ new Date(item.created_at).toLocaleString('tr-TR') }}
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
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { api, getErrorMessage, type UrunDetayResponse } from '../services/api';

const route = useRoute();
const detay = ref<UrunDetayResponse | null>(null);
const yukleniyor = ref(false);
const hata = ref('');

const headers = [
  { title: 'Tarih / Saat', key: 'created_at' },
  { title: 'Hareket Tipi', key: 'hareket_tipi' },
  { title: 'Miktar', key: 'miktar', align: 'end' as const },
  { title: 'Açıklama', key: 'aciklama' },
];

async function detayGetir() {
  yukleniyor.value = true;
  hata.value = '';
  try {
    const res = await api.get<UrunDetayResponse>(`/urunler/${route.params.id}`);
    detay.value = res.data;
  } catch (err) {
    hata.value = getErrorMessage(err);
  } finally {
    yukleniyor.value = false;
  }
}

onMounted(detayGetir);
</script>