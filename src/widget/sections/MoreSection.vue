<script setup lang="ts">
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { set } from '@/engine/actions'
import { tr, trf } from '@/engine/i18n'
import { state, ui } from '@/engine/store'
import GroupSection from '../GroupSection.vue'
import BlockCard from '../BlockCard.vue'
import BitsiSelect from '../BitsiSelect.vue'

const POS = [
  { value: 'auto', label: 'Otomatis (hindari tabrakan)' },
  { value: 'br', label: 'Kanan bawah' },
  { value: 'bl', label: 'Kiri bawah' },
  { value: 'tr', label: 'Kanan atas' },
  { value: 'tl', label: 'Kiri atas' },
]
const label = (v: string) => tr(POS.find(o => o.value === v)?.label || v)
</script>

<template>
  <GroupSection id="ap-more-h" title="Pengaturan lain">
    <BlockCard icon="pos" title="Posisi tombol menu" for-id="ap-fabpos">
      <BitsiSelect id="ap-fabpos" :model-value="state.fabPos" :options="POS"
        @update:model-value="(v) => set('fabPos', v as never, trf('Posisi tombol: {n}', { n: label(v) }))" />
    </BlockCard>
    <!-- hidup berdampingan dengan widget aksesibilitas lain -->
    <Alert v-if="ui.otherWidgets.length || ui.foreignFilter" id="ap-coexist" class="rounded-[18px] border-[#e0c870] bg-[#fff8dc] p-4 text-[13px] text-[#4d3800]">
      <AlertDescription class="text-[13px] leading-[1.45] text-[#4d3800]">
        <span v-if="ui.otherWidgets.length">
          {{ trf('Terdeteksi widget aksesibilitas lain: {n}. Efek kedua widget dapat bertumpuk; sebaiknya pakai salah satu saja.', { n: ui.otherWidgets.join(', ') }) }}
          <span class="mt-2 flex flex-wrap gap-1.5"><Badge v-for="w in ui.otherWidgets" :key="w" variant="outline" class="border-[#b8860b] text-[#4d3800]">{{ w }}</Badge></span>
        </span>
        <span v-if="ui.foreignFilter" class="mt-1 block">{{ tr('Halaman sudah memakai filter warna dari pihak lain; mode gelap BITSI dapat bertumpuk.') }}</span>
      </AlertDescription>
    </Alert>
  </GroupSection>
</template>
