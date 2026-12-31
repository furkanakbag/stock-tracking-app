<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-4 flex-wrap ga-2">
      <v-btn variant="text" prepend-icon="mdi-arrow-left" to="/stock-status">
        Stok Durumuna Dön
      </v-btn>
      <v-btn
        v-if="detail?.product.is_active"
        color="primary"
        prepend-icon="mdi-swap-horizontal"
        :to="`/movements?product_id=${detail.product.id}`"
      >
        Bu Ürün İçin Hareket Ekle
      </v-btn>
    </div>

    <v-progress-linear v-if="isLoading" indeterminate color="primary" class="mb-4" />
    <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4">{{ errorMessage }}</v-alert>

    <template v-if="detail">
      <!-- Ürün Temel Bilgileri -->
      <v-card class="mb-4">
        <v-card-text class="d-flex align-center justify-space-between flex-wrap ga-4">
          <div>
            <div class="text-overline text-medium-emphasis">
              {{ detail.product.category?.name }} • SKU: {{ detail.product.sku }}
            </div>
            <h1 class="text-h5 font-weight-bold">{{ detail.product.name }}</h1>
            <div class="text-body-2 text-medium-emphasis mt-1">
              Kritik Stok Eşiği: <strong>{{ detail.product.critical_threshold }}</strong> adet
            </div>
          </div>

          <div class="d-flex ga-2 align-center">
            <v-chip :color="detail.product.is_active ? 'success' : 'grey'" variant="tonal">
              {{ detail.product.is_active ? 'Aktif Ürün' : 'Pasif Ürün' }}
            </v-chip>
            <v-chip
              v-if="detail.summary"
              :color="detail.summary.stock_status === 'CRITICAL' ? 'error' : 'success'"
              variant="flat"
              size="large"
            >
              {{ STOCK_STATUS_LABELS[detail.summary.stock_status] }}
            </v-chip>
          </div>
        </v-card-text>
      </v-card>

      <!-- Anlık VIEW Özeti -->
      <v-row v-if="detail.summary" class="mb-4">
        <v-col cols="12" sm="4">
          <v-card>
            <v-card-text>
              <div class="text-caption text-medium-emphasis">Toplam Giriş</div>
              <div class="text-h4 font-weight-bold text-success">
                +{{ detail.summary.total_in }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card>
            <v-card-text>
              <div class="text-caption text-medium-emphasis">Toplam Çıkış</div>
              <div class="text-h4 font-weight-bold text-error">
                -{{ detail.summary.total_out }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card :color="detail.summary.stock_status === 'CRITICAL' ? 'red-lighten-5' : undefined">
            <v-card-text>
              <div class="text-caption text-medium-emphasis">Mevcut Net Stok</div>
              <div
                class="text-h4 font-weight-bold"
                :class="detail.summary.stock_status === 'CRITICAL' ? 'text-error' : 'text-primary'"
              >
                {{ detail.summary.current_stock }}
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
          :items="detail.movements"
          no-data-text="Bu ürün için henüz giriş veya çıkış hareketi yapılmamış."
        >
          <template #item.created_at="{ item }">
            {{ formatDate(item.created_at) }}
          </template>
          <template #item.movement_type="{ item }">
            <MovementTypeChip :type="item.movement_type" />
          </template>
          <template #item.quantity="{ item }">
            <span
              class="font-weight-bold"
              :class="item.movement_type === 'IN' ? 'text-success' : 'text-error'"
            >
              {{ item.movement_type === 'IN' ? '+' : '-' }}{{ item.quantity }}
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
import MovementTypeChip from '../components/MovementTypeChip.vue';
import { useAsyncAction } from '../composables/useAsyncAction';
import * as productService from '../services/productService';
import { type ProductDetailResponse } from '../types';
import { formatDate, STOCK_STATUS_LABELS } from '../utils/format';

const route = useRoute();
const { isLoading, errorMessage, run } = useAsyncAction();
const detail = ref<ProductDetailResponse | null>(null);

const headers = [
  { title: 'Tarih / Saat', key: 'created_at' },
  { title: 'Hareket Tipi', key: 'movement_type' },
  { title: 'Miktar', key: 'quantity', align: 'end' as const },
  { title: 'Açıklama', key: 'description' },
];

async function loadDetail() {
  await run(async () => {
    detail.value = await productService.fetchProductDetail(route.params.id ?? '');
  });
}

onMounted(loadDetail);
</script>
