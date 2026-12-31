<template>
  <v-chip :color="tip === 'GIRIS' ? 'success' : 'error'" size="small" variant="flat">
    {{ tip }}
  </v-chip>
</template>

<script setup lang="ts">
import { type HareketTipi } from '../types';

defineProps<{ tip: HareketTipi }>();
</script>
