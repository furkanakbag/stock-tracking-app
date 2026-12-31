<template>
  <v-row class="mb-4">
    <v-col cols="12" sm="4">
      <v-card variant="elevated">
        <v-card-text class="d-flex align-center justify-space-between">
          <div>
            <div class="text-caption text-medium-emphasis">Listelenen Ürün</div>
            <div class="text-h4 font-weight-bold">{{ rows.length }}</div>
          </div>
          <v-icon icon="mdi-package-variant" size="36" color="primary" />
        </v-card-text>
      </v-card>
    </v-col>
    <v-col cols="12" sm="4">
      <v-card variant="elevated" :color="criticalCount > 0 ? 'red-lighten-5' : undefined">
        <v-card-text class="d-flex align-center justify-space-between">
          <div>
            <div class="text-caption text-medium-emphasis">Kritik Seviyedeki Ürün</div>
            <div class="text-h4 font-weight-bold text-error">{{ criticalCount }}</div>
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
            <div class="text-h4 font-weight-bold text-success">{{ totalNetStock }}</div>
          </div>
          <v-icon icon="mdi-counter" size="36" color="success" />
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { type StockStatusRow } from '../types';

const props = defineProps<{ rows: StockStatusRow[] }>();

const criticalCount = computed(
  () => props.rows.filter((r) => r.stock_status === 'CRITICAL').length
);

const totalNetStock = computed(() =>
  props.rows.reduce((acc, r) => acc + r.current_stock, 0)
);
</script>
