<script setup lang="ts">
import { tr } from '@/engine/i18n'
defineProps<{ id: string; title: string; grid?: boolean }>()
</script>

<template>
  <div class="flex flex-col gap-2.5" role="group" :aria-labelledby="id">
    <span :id="id" class="mx-1 block text-sm font-bold text-[#334155]">{{ tr(title) }}</span>
    <div v-if="$slots.grid" class="grid grid-cols-2 gap-2.5 max-[340px]:grid-cols-1">
      <slot name="grid" />
    </div>
    <slot />
  </div>
</template>
