<template>
  <v-dialog v-model="acik" max-width="520">
    <v-card>
      <v-card-title>{{ urun ? 'Ürünü Düzenle' : 'Yeni Ürün Tanımla' }}</v-card-title>
      <v-card-text>
        <v-alert v-if="hata" type="error" variant="tonal" class="mb-3">
          {{ hata }}
        </v-alert>

        <v-form @submit.prevent="gonder">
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
            v-model="form.ad"
            label="Ürün Adı *"
            variant="outlined"
            density="compact"
            class="mb-3"
            required
          />
          <v-select
            v-model="form.kategori_id"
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
            v-model.number="form.kritik_esik"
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
        <v-btn variant="text" @click="acik = false">İptal</v-btn>
        <v-btn color="primary" :loading="kaydediliyor" @click="gonder">
          Kaydet
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import { type Kategori, type Urun, type UrunPayload } from '../types';

const acik = defineModel<boolean>({ required: true });

const props = defineProps<{
  urun: Urun | null; // null ise yeni ürün eklenir
  kategoriler: Kategori[];
  hata: string;
  kaydediliyor: boolean;
}>();

const emit = defineEmits<{ kaydet: [payload: UrunPayload] }>();

const form = reactive<UrunPayload>({
  sku: '',
  ad: '',
  kategori_id: null,
  kritik_esik: 5,
});

// Dialog her açıldığında formu seçili ürüne göre doldur ya da sıfırla
watch(acik, (acildi) => {
  if (!acildi) return;
  form.sku = props.urun?.sku ?? '';
  form.ad = props.urun?.ad ?? '';
  form.kategori_id = props.urun ? props.urun.kategori_id : (props.kategoriler[0]?.id ?? null);
  form.kritik_esik = props.urun ? props.urun.kritik_esik : 5;
});

function gonder() {
  emit('kaydet', { ...form });
}
</script>
