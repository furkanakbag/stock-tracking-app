<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-4 flex-wrap ga-2">
      <h1 class="text-h5 font-weight-bold">Stok Hareketleri (Giriş / Çıkış)</h1>
      <v-btn variant="tonal" color="primary" prepend-icon="mdi-chart-box-outline" to="/stock-status">
        Stok Durumu Raporuna Git
      </v-btn>
    </div>

    <!-- Yeni Hareket Formu -->
    <v-card class="mb-6">
      <v-card-title>Yeni Stok Hareketi İşle</v-card-title>
      <v-card-text>
        <v-alert v-if="errorMessage" type="error" variant="tonal" closable class="mb-4" @click:close="errorMessage = ''">
          {{ errorMessage }}
        </v-alert>
        <v-alert v-if="successMessage" type="success" variant="tonal" closable class="mb-4" @click:close="successMessage = ''">
          {{ successMessage }}
        </v-alert>

        <v-form @submit.prevent="saveMovement">
          <v-row>
            <v-col cols="12" md="4">
              <v-select
                v-model="form.product_id"
                :items="activeProductOptions"
                item-title="label"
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
                v-model="form.movement_type"
                :items="movementTypeOptions"
                label="Hareket Tipi *"
                variant="outlined"
                density="compact"
                required
              />
            </v-col>

            <v-col cols="12" md="2">
              <v-text-field
                v-model.number="form.quantity"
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
                v-model="form.description"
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
              :color="form.movement_type === 'IN' ? 'success' : 'error'"
              :prepend-icon="form.movement_type === 'IN' ? 'mdi-arrow-down-bold' : 'mdi-arrow-up-bold'"
              :loading="isSaving"
            >
              {{ form.movement_type === 'IN' ? 'Mal Kabul (GİRİŞ) Kaydet' : 'Stok Çıkışı (ÇIKIŞ) Kaydet' }}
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
        :items="movements"
        :loading="isLoading"
        no-data-text="Henüz stok hareketi kaydedilmemiş."
      >
        <template #item.created_at="{ item }">
          {{ formatDate(item.created_at) }}
        </template>

        <template #item.product="{ item }">
          <router-link
            v-if="item.product"
            :to="`/products/${item.product.id}`"
            class="text-decoration-none font-weight-medium text-primary"
          >
            {{ item.product.sku }} - {{ item.product.name }}
          </router-link>
        </template>

        <template #item.category="{ item }">
          {{ item.product?.category?.name || '-' }}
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
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import MovementTypeChip from '../components/MovementTypeChip.vue';
import { useAsyncAction } from '../composables/useAsyncAction';
import * as movementService from '../services/movementService';
import * as productService from '../services/productService';
import { type MovementType, type StockMovement, type Product } from '../types';
import { formatDate, MOVEMENT_TYPE_LABELS } from '../utils/format';

const route = useRoute();
const { isLoading: isSaving, errorMessage, run } = useAsyncAction();

const products = ref<Product[]>([]);
const movements = ref<StockMovement[]>([]);
const isLoading = ref(false);
const successMessage = ref('');

const form = reactive({
  product_id: null as number | null,
  movement_type: 'IN' as MovementType,
  quantity: 1,
  description: '',
});

const movementTypeOptions = [
  { title: 'GİRİŞ (Mal Kabul)', value: 'IN' },
  { title: 'ÇIKIŞ (Sevkiyat / Kullanım)', value: 'OUT' },
];

const headers = [
  { title: 'Tarih / Saat', key: 'created_at' },
  { title: 'Ürün', key: 'product' },
  { title: 'Kategori', key: 'category' },
  { title: 'Tip', key: 'movement_type' },
  { title: 'Miktar', key: 'quantity', align: 'end' as const },
  { title: 'Açıklama', key: 'description' },
];

const activeProductOptions = computed(() =>
  products.value
    .filter((p) => p.is_active)
    .map((p) => ({
      id: p.id,
      label: `${p.sku} - ${p.name} (${p.category?.name || ''})`,
    }))
);

async function loadData() {
  isLoading.value = true;
  try {
    const [productList, movementList] = await Promise.all([
      productService.fetchProducts(),
      movementService.fetchMovements(),
    ]);
    products.value = productList;
    movements.value = movementList;

    const queryProductId = Number(route.query.product_id);
    if (queryProductId && activeProductOptions.value.some((p) => p.id === queryProductId)) {
      form.product_id = queryProductId;
    }
  } finally {
    isLoading.value = false;
  }
}

async function saveMovement() {
  errorMessage.value = '';
  successMessage.value = '';

  const productId = form.product_id;
  if (!productId) {
    errorMessage.value = 'Lütfen bir ürün seçin.';
    return;
  }

  await run(async () => {
    await movementService.createMovement({
      product_id: productId,
      movement_type: form.movement_type,
      quantity: form.quantity,
      description: form.description,
    });
    successMessage.value = `${MOVEMENT_TYPE_LABELS[form.movement_type]} hareketi (${form.quantity} adet) başarıyla kaydedildi.`;
    form.quantity = 1;
    form.description = '';
    movements.value = await movementService.fetchMovements();
  });
}

onMounted(loadData);
</script>
