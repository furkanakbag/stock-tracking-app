<template>
  <v-app>
    <v-app-bar color="primary" elevation="2">
      <v-app-bar-title class="font-weight-bold">
        <v-icon start icon="mdi-warehouse" />
        Stok Takip Sistemi
      </v-app-bar-title>

      <template #append>
        <v-btn to="/stock-status" variant="text" prepend-icon="mdi-chart-box-outline">
          Stok Durumu
        </v-btn>
        <v-btn to="/products" variant="text" prepend-icon="mdi-package-variant-closed">
          Ürünler &amp; Kategoriler
        </v-btn>
        <v-btn to="/movements" variant="text" prepend-icon="mdi-swap-horizontal-bold">
          Stok Hareketleri
        </v-btn>
      </template>
    </v-app-bar>

    <v-main class="bg-background">
      <v-container max-width="1280" class="py-6">
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>