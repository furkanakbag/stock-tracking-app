<template>
  <v-dialog v-model="isOpen" max-width="520">
    <v-card>
      <v-card-title>{{ product ? 'Ürünü Düzenle' : 'Yeni Ürün Tanımla' }}</v-card-title>
      <v-card-text>
        <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-3">
          {{ errorMessage }}
        </v-alert>

        <v-form @submit.prevent="submit">
          <v-text-field
            v-model="form.sku"
            label="SKU Kodu (Benzersiz) *"
            placeholder="Örn: ELK-001"
            variant="outlined"
            density="compact"
            class="mb-3"
            required
          />
          <v-text-field
            v-model="form.name"
            label="Ürün Adı *"
            variant="outlined"
            density="compact"
            class="mb-3"
            required
          />
          <v-select
            v-model="form.category_id"
            :items="categories"
            item-title="name"
            item-value="id"
            label="Kategori *"
            variant="outlined"
            density="compact"
            class="mb-3"
            required
          />
          <v-text-field
            v-model.number="form.critical_threshold"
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
        <v-btn variant="text" @click="isOpen = false">İptal</v-btn>
        <v-btn color="primary" :loading="isSaving" @click="submit">
          Kaydet
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import { type Category, type Product, type ProductPayload } from '../types';

const isOpen = defineModel<boolean>({ required: true });

const props = defineProps<{
  product: Product | null; // null ise yeni ürün eklenir
  categories: Category[];
  errorMessage: string;
  isSaving: boolean;
}>();

const emit = defineEmits<{ save: [payload: ProductPayload] }>();

const form = reactive<ProductPayload>({
  sku: '',
  name: '',
  category_id: null,
  critical_threshold: 5,
});

// Dialog her açıldığında formu seçili ürüne göre doldur ya da sıfırla
watch(isOpen, (opened) => {
  if (!opened) return;
  form.sku = props.product?.sku ?? '';
  form.name = props.product?.name ?? '';
  form.category_id = props.product ? props.product.category_id : (props.categories[0]?.id ?? null);
  form.critical_threshold = props.product ? props.product.critical_threshold : 5;
});

function submit() {
  emit('save', { ...form });
}
</script>
