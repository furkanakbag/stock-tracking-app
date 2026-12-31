<template>
  <div>
    <h1 class="text-h5 font-weight-bold mb-4">Ürün ve Kategori Yönetimi</h1>

    <v-alert
      v-if="notification.message"
      :type="notification.type"
      variant="tonal"
      closable
      class="mb-4"
      @click:close="notification.message = ''"
    >
      {{ notification.message }}
    </v-alert>

    <v-tabs v-model="activeTab" color="primary" class="mb-4">
      <v-tab value="products" prepend-icon="mdi-package-variant-closed">Ürünler</v-tab>
      <v-tab value="categories" prepend-icon="mdi-shape-outline">Kategoriler</v-tab>
    </v-tabs>

    <v-window v-model="activeTab">
      <!-- ÜRÜNLER SEKMESİ -->
      <v-window-item value="products">
        <v-card>
          <v-card-title class="d-flex align-center justify-space-between flex-wrap ga-2">
            <span>Tanımlı Ürünler</span>
            <v-btn
              color="primary"
              prepend-icon="mdi-plus"
              :disabled="categories.length === 0"
              @click="openCreateModal"
            >
              Yeni Ürün Ekle
            </v-btn>
          </v-card-title>

          <v-alert
            v-if="categories.length === 0"
            type="info"
            variant="tonal"
            class="mx-4 mb-2"
          >
            Ürün eklemeden önce "Kategoriler" sekmesinden en az bir kategori oluşturun.
          </v-alert>

          <v-data-table
            :headers="productHeaders"
            :items="products"
            no-data-text="Henüz ürün tanımlanmamış."
          >
            <template #item.category="{ item }">
              {{ item.category?.name || '-' }}
            </template>

            <template #item.is_active="{ item }">
              <v-chip :color="item.is_active ? 'success' : 'grey'" size="small" variant="flat">
                {{ item.is_active ? 'Aktif' : 'Pasif' }}
              </v-chip>
            </template>

            <template #item.actions="{ item }">
              <div class="d-flex ga-1">
                <v-btn
                  size="small"
                  variant="text"
                  color="primary"
                  icon="mdi-eye"
                  title="Ürün Kartı"
                  :to="`/products/${item.id}`"
                />
                <v-btn
                  size="small"
                  variant="text"
                  color="secondary"
                  icon="mdi-pencil"
                  title="Düzenle"
                  @click="openEditModal(item)"
                />
                <v-btn
                  size="small"
                  variant="text"
                  :color="item.is_active ? 'warning' : 'success'"
                  :icon="item.is_active ? 'mdi-archive-arrow-down' : 'mdi-archive-arrow-up'"
                  :title="item.is_active ? 'Pasife Al (Yumuşak Silme)' : 'Aktifleştir'"
                  @click="toggleProductStatus(item)"
                />
                <v-btn
                  size="small"
                  variant="text"
                  color="error"
                  icon="mdi-delete"
                  title="Kalıcı Sil"
                  @click="removeProduct(item)"
                />
              </div>
            </template>
          </v-data-table>
        </v-card>
      </v-window-item>

      <!-- KATEGORİLER SEKMESİ -->
      <v-window-item value="categories">
        <v-row>
          <v-col cols="12" md="4">
            <v-card>
              <v-card-title>Yeni Kategori Ekle</v-card-title>
              <v-card-text>
                <v-form @submit.prevent="addCategory">
                  <v-text-field
                    v-model="categoryForm.name"
                    label="Kategori Adı *"
                    variant="outlined"
                    density="compact"
                    class="mb-3"
                    required
                  />
                  <v-textarea
                    v-model="categoryForm.description"
                    label="Açıklama (İsteğe Bağlı)"
                    variant="outlined"
                    density="compact"
                    rows="3"
                    class="mb-3"
                  />
                  <v-btn type="submit" color="primary" block :loading="isSaving">
                    Kategori Kaydet
                  </v-btn>
                </v-form>
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" md="8">
            <v-card>
              <v-card-title>Mevcut Kategoriler</v-card-title>
              <v-data-table
                :headers="categoryHeaders"
                :items="categories"
                no-data-text="Henüz kategori eklenmemiş."
              >
                <template #item.actions="{ item }">
                  <v-btn
                    size="small"
                    variant="text"
                    color="error"
                    icon="mdi-delete"
                    title="Kategoriyi Sil"
                    @click="removeCategory(item)"
                  />
                </template>
              </v-data-table>
            </v-card>
          </v-col>
        </v-row>
      </v-window-item>
    </v-window>

    <!-- Ürün Ekle / Düzenle Dialog -->
    <ProductFormDialog
      v-model="isProductDialogOpen"
      :product="editingProduct"
      :categories="categories"
      :error-message="modalError"
      :is-saving="isSaving"
      @save="saveProduct"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import ProductFormDialog from '../components/ProductFormDialog.vue';
import { useAsyncAction } from '../composables/useAsyncAction';
import * as categoryService from '../services/categoryService';
import * as productService from '../services/productService';
import { type Category, type Product, type ProductPayload } from '../types';

const activeTab = ref('products');
const categories = ref<Category[]>([]);
const products = ref<Product[]>([]);

// Kategori ekleme ve ürün kaydetme ortak "kaydediliyor" durumunu paylaşır
const { isLoading: isSaving, errorMessage: modalError, run: runSave } = useAsyncAction();
const { run: runRowAction } = useAsyncAction();

const notification = reactive<{ type: 'success' | 'error' | 'warning'; message: string }>({
  type: 'success',
  message: '',
});

const categoryForm = reactive({
  name: '',
  description: '',
});

const isProductDialogOpen = ref(false);
const editingProduct = ref<Product | null>(null);

const productHeaders = [
  { title: 'SKU', key: 'sku' },
  { title: 'Ürün Adı', key: 'name' },
  { title: 'Kategori', key: 'category' },
  { title: 'Kritik Eşik', key: 'critical_threshold', align: 'end' as const },
  { title: 'Durum', key: 'is_active' },
  { title: 'İşlemler', key: 'actions', sortable: false },
];

const categoryHeaders = [
  { title: 'ID', key: 'id' },
  { title: 'Kategori Adı', key: 'name' },
  { title: 'Açıklama', key: 'description' },
  { title: 'Sil', key: 'actions', sortable: false, align: 'end' as const },
];

function showNotification(type: 'success' | 'error' | 'warning', message: string) {
  notification.type = type;
  notification.message = message;
}

function showError(message: string) {
  showNotification('error', message);
}

async function loadData() {
  const [categoryList, productList] = await Promise.all([
    categoryService.fetchCategories(),
    productService.fetchProducts(),
  ]);
  categories.value = categoryList;
  products.value = productList;
}

async function addCategory() {
  if (!categoryForm.name.trim()) return;
  await runSave(async () => {
    await categoryService.createCategory({
      name: categoryForm.name,
      description: categoryForm.description,
    });
    categoryForm.name = '';
    categoryForm.description = '';
    await loadData();
    showNotification('success', 'Kategori başarıyla eklendi.');
  }, showError);
}

async function removeCategory(category: Category) {
  await runRowAction(async () => {
    await categoryService.deleteCategory(category.id);
    await loadData();
    showNotification('success', `"${category.name}" kategorisi silindi.`);
  }, showError);
}

function openCreateModal() {
  editingProduct.value = null;
  modalError.value = '';
  isProductDialogOpen.value = true;
}

function openEditModal(product: Product) {
  editingProduct.value = product;
  modalError.value = '';
  isProductDialogOpen.value = true;
}

async function saveProduct(payload: ProductPayload) {
  // Hata mesajı dialog içinde (modalError) gösterilir
  await runSave(async () => {
    if (editingProduct.value) {
      await productService.updateProduct(editingProduct.value.id, payload);
      showNotification('success', 'Ürün güncellendi.');
    } else {
      await productService.createProduct(payload);
      showNotification('success', 'Yeni ürün eklendi.');
    }
    isProductDialogOpen.value = false;
    await loadData();
  });
}

async function toggleProductStatus(product: Product) {
  await runRowAction(async () => {
    const result = await productService.updateProductStatus(product.id, !product.is_active);
    await loadData();
    showNotification('success', result.message);
  }, showError);
}

async function removeProduct(product: Product) {
  await runRowAction(async () => {
    await productService.deleteProduct(product.id);
    await loadData();
    showNotification('success', `"${product.name}" kalıcı olarak silindi.`);
  }, showError);
}

onMounted(loadData);
</script>
