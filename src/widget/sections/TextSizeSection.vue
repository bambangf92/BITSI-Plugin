<script setup lang="ts">
import { scaleDown, scaleUp } from '@/engine/actions'
import { ui } from '@/engine/store'
import BlockCard from '../BlockCard.vue'
import BitsiButton from '../BitsiButton.vue'
</script>

<template>
  <BlockCard icon="fontsize" title="Ukuran teks">
    <div class="mt-3 flex items-center gap-2.5">
      <BitsiButton class="w-14 flex-none text-lg" :aria-label="$t('A− perkecil teks')" @click="scaleDown">A−</BitsiButton>
      <output id="ap-fsout" :aria-label="$t('Ukuran teks saat ini')" class="flex-1 text-center text-[22px] font-bold text-cobalt">{{ ui.effScale }}%</output>
      <BitsiButton class="w-14 flex-none text-lg" :aria-label="$t('A+ perbesar teks')" @click="scaleUp">A+</BitsiButton>
    </div>
  </BlockCard>
</template>
