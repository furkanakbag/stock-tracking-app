import { createRouter, createWebHistory } from 'vue-router';
import StokDurumuView from '../views/StokDurumuView.vue';
import UrunlerView from '../views/UrunlerView.vue';
import HareketlerView from '../views/HareketlerView.vue';
import UrunDetayView from '../views/UrunDetayView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/stok-durumu' },
    { path: '/stok-durumu', name: 'stok-durumu', component: StokDurumuView },
    { path: '/urunler', name: 'urunler', component: UrunlerView },
    { path: '/urunler/:id', name: 'urun-detay', component: UrunDetayView },
    { path: '/hareketler', name: 'hareketler', component: HareketlerView },
  ],
});

export default router;