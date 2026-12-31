<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-4 flex-wrap ga-2">
      <div>
        <h1 class="text-h5 font-weight-bold">Stok Durumu ve Raporlar</h1>
        <div class="text-body-2 text-medium-emphasis">
          Veri kaynağı: PostgreSQL <code>v_stock_status</code> VIEW
        </div>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" to="/movements">
        Yeni Stok Hareketi
      </v-btn>
    </div>

    <!-- Özet Kartları -->
    <StockSummaryCards :rows="rows" />

    <!-- Filtreler -->
    <v-card class="mb-4">
      <v-card-text>
        <v-row align="center">
          <v-col cols="12" sm="4">
            <v-text-field
              v-model="searchQuery"
              label="Ürün Adı veya SKU Ara"
              prepend-inner-icon="mdi-magnify"
              density="compact"
              clearable
              hide-details
              @update:model-value="loadStockStatus"
            />
          </v-col>
          <v-col cols="12" sm="3">
            <v-select
              v-model="selectedCategory"
              :items="categories"
              item-title="name"
              item-value="id"
              label="Kategori Filtresi"
              density="compact"
              clearable
              hide-details
              @update:model-value="loadStockStatus"
            />
          </v-col>
          <v-col cols="12" sm="3">
            <v-select
              v-model="selectedStatus"
              :items="statusOptions"
              label="Stok Durumu"
              density="compact"
              clearable
              hide-details
              @update:model-value="loadStockStatus"
            />
          </v-col>
          <v-col cols="12" sm="2">
            <v-checkbox
              v-model="showInactive"
              label="Pasifler"
              density="compact"
              hide-details
              @update:model-value="loadStockStatus"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4">
      {{ errorMessage }}
    </v-alert>

    <!-- Stok Tablosu -->
    <v-card>
      <v-data-table
        :headers="headers"
        :items="rows"
        :loading="isLoading"
        :row-props="getRowProps"
        hover
        no-data-text="Kayıtlı ürün bulunamadı. Önce Ürünler sayfasından ürün ekleyin."
        @click:row="handleRowClick"
      >
        <template #item.sku="{ item }">
          <span class="font-weight-medium">{{ item.sku }}</span>
          <v-chip v-if="!item.is_active" size="x-small" color="grey" class="ml-2">Pasif</v-chip>
        </template>

        <template #item.current_stock="{ item }">
          <span
            class="font-weight-bold text-body-1"
            :class="item.stock_status === 'CRITICAL' ? 'text-error' : 'text-success'"
          >
            {{ item.current_stock }}
          </span>
        </template>

        <template #item.stock_status="{ item }">
          <v-chip
            :color="item.stock_status === 'CRITICAL' ? 'error' : 'success'"
            size="small"
            variant="flat"
            :prepend-icon="item.stock_status === 'CRITICAL' ? 'mdi-alert' : 'mdi-check-circle'"
          >
            {{ STOCK_STATUS_LABELS[item.stock_status] }}
          </v-chip>
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex ga-1" @click.stop>
            <v-btn
              size="small"
              variant="tonal"
              color="primary"
              prepend-icon="mdi-card-text-outline"
              :to="`/products/${item.product_id}`"
            >
              Kart
            </v-btn>
            <v-btn
              size="small"
              variant="tonal"
              color="secondary"
              prepend-icon="mdi-swap-horizontal"
              :disabled="!item.is_active"
              :to="`/movements?product_id=${item.product_id}`"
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
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import StockSummaryCards from '../components/StockSummaryCards.vue';
import { useAsyncAction } from '../composables/useAsyncAction';
import * as categoryService from '../services/categoryService';
import * as stockStatusService from '../services/stockStatusService';
import { type Category, type StockStatus, type StockStatusFilter, type StockStatusRow } from '../types';
import { STOCK_STATUS_LABELS } from '../utils/format';

const router = useRouter();
const { isLoading, errorMessage, run } = useAsyncAction();

const rows = ref<StockStatusRow[]>([]);
const categories = ref<Category[]>([]);

const searchQuery = ref('');
const selectedCategory = ref<number | null>(null);
const selectedStatus = ref<StockStatus | null>(null);
const showInactive = ref(false);

const statusOptions = [
  { title: 'Kritik Seviye', value: 'CRITICAL' },
  { title: 'Normal Seviye', value: 'NORMAL' },
];

const headers = [
  { title: 'SKU', key: 'sku' },
  { title: 'Ürün Adı', key: 'product_name' },
  { title: 'Kategori', key: 'category_name' },
  { title: 'Toplam Giriş', key: 'total_in', align: 'end' as const },
  { title: 'Toplam Çıkış', key: 'total_out', align: 'end' as const },
  { title: 'Mevcut Stok', key: 'current_stock', align: 'end' as const },
  { title: 'Kritik Eşik', key: 'critical_threshold', align: 'end' as const },
  { title: 'Durum', key: 'stock_status' },
  { title: 'İşlemler', key: 'actions', sortable: false },
];

function getRowProps({ item }: { item: StockStatusRow }) {
  return item.stock_status === 'CRITICAL' ? { class: 'critical-row' } : {};
}

function handleRowClick(_event: Event, row: { item: StockStatusRow }) {
  router.push(`/products/${row.item.product_id}`);
}

async function loadCategories() {
  categories.value = await categoryService.fetchCategories();
}

async function loadStockStatus() {
  await run(async () => {
    const params: StockStatusFilter = {};
    if (selectedCategory.value) params.category_id = selectedCategory.value;
    if (selectedStatus.value) params.status = selectedStatus.value;
    if (searchQuery.value?.trim()) params.search = searchQuery.value.trim();
    if (showInactive.value) params.active_only = 'false';

    rows.value = await stockStatusService.fetchStockStatus(params);
  });
}

onMounted(async () => {
  await loadCategories();
  await loadStockStatus();
});
</script>

<style scoped>
:deep(.critical-row) {
  background-color: #fef2f2 !important;
  cursor: pointer;
}
:deep(tbody tr) {
  cursor: pointer;
}
</style>
