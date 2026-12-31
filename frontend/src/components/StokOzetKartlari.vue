<template>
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
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { type StokDurumuRow } from '../types';

const props = defineProps<{ satirlar: StokDurumuRow[] }>();

const kritikSayisi = computed(
  () => props.satirlar.filter((s) => s.stok_durumu === 'KRITIK').length
);

const toplamNetStok = computed(() =>
  props.satirlar.reduce((acc, s) => acc + s.mevcut_stok, 0)
);
</script>
