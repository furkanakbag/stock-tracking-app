import { createRouter, createWebHistory } from 'vue-router';
import StockStatusView from '../views/StockStatusView.vue';
import ProductsView from '../views/ProductsView.vue';
import MovementsView from '../views/MovementsView.vue';
import ProductDetailView from '../views/ProductDetailView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/stock-status' },
    { path: '/stock-status', name: 'stock-status', component: StockStatusView },
    { path: '/products', name: 'products', component: ProductsView },
    { path: '/products/:id', name: 'product-detail', component: ProductDetailView },
    { path: '/movements', name: 'movements', component: MovementsView },
  ],
});

export default router;
