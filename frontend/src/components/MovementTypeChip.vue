<template>
  <v-chip :color="type === 'IN' ? 'success' : 'error'" size="small" variant="flat">
    {{ MOVEMENT_TYPE_LABELS[type] }}
  </v-chip>
</template>

<script setup lang="ts">
import { type MovementType } from '../types';
import { MOVEMENT_TYPE_LABELS } from '../utils/format';

defineProps<{ type: MovementType }>();
</script>
