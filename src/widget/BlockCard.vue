<script setup lang="ts">
import { Card } from '@/components/ui/card'
import { tr } from '@/engine/i18n'
import BadgeIcon from './BadgeIcon.vue'

// Kartu blok (kepala ikon + judul) untuk pilihan, tombol, dan catatan.
defineProps<{ icon: string; title: string; forId?: string; titleId?: string }>()
</script>

<template>
  <Card class="block gap-0 rounded-[18px] bg-white p-4 text-[15px] shadow-soft ring-0">
    <div class="flex items-center gap-3">
      <BadgeIcon :name="icon" />
      <label v-if="forId" :id="titleId" :for="forId" class="cursor-pointer text-[15px] leading-[1.3] font-bold text-ink">{{ tr(title) }}</label>
      <span v-else :id="titleId" class="text-[15px] leading-[1.3] font-bold text-ink">{{ tr(title) }}</span>
    </div>
    <slot />
  </Card>
</template>
