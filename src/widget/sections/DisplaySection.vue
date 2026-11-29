<script setup lang="ts">
import { set } from '@/engine/actions'
import { trf, tr } from '@/engine/i18n'
import { state } from '@/engine/store'
import GroupSection from '../GroupSection.vue'
import ToggleCard from '../ToggleCard.vue'
import BlockCard from '../BlockCard.vue'
import BitsiSelect from '../BitsiSelect.vue'
import Note from '../Note.vue'

const COLOR = [
  { value: 'none', label: 'Normal (tanpa filter)' },
  { value: 'protanopia', label: 'Koreksi protanopia (merah)' },
  { value: 'deuteranopia', label: 'Koreksi deuteranopia (hijau)' },
  { value: 'tritanopia', label: 'Koreksi tritanopia (biru)' },
]
const SAT = [
  { value: 'normal', label: 'Normal' },
  { value: 'low', label: 'Rendah (warna lembut)' },
  { value: 'gray', label: 'Tanpa warna (abu-abu)' },
  { value: 'high', label: 'Tinggi (warna lebih pekat)' },
]
const GUIDE = [
  { value: 'off', label: 'Mati' },
  { value: 'ruler', label: 'Penggaris (sorot satu baris)' },
  { value: 'mask', label: 'Marker (redupkan sekitar baris)' },
]
const GH = [
  { value: '32', label: 'Tipis (32 px)' },
  { value: '48', label: 'Sedang (48 px)' },
  { value: '72', label: 'Tebal (72 px)' },
  { value: '110', label: 'Sangat tebal (110 px)' },
]
const label = (list: { value: string; label: string }[], v: string) => tr(list.find(o => o.value === v)?.label || v)
</script>

<template>
  <GroupSection id="ap-disp-h" title="Tampilan">
    <template #grid>
      <ToggleCard id="spacing" label="Spasi teks lebih lega" state-key="textSpacing" />
      <ToggleCard id="dys" label="Font ramah disleksia" state-key="dyslexiaFont" />
      <ToggleCard id="contrast" label="Kontras tinggi" state-key="highContrast" />
      <ToggleCard id="dark" label="Mode gelap" state-key="dark" />
      <ToggleCard id="motion" label="Kurangi animasi" state-key="reduceMotion" />
      <ToggleCard id="targets" label="Perbesar target klik (44 px)" state-key="bigTargets" />
    </template>
    <BlockCard icon="eye" title="Koreksi buta warna (eksperimental)" for-id="ap-cf">
      <BitsiSelect id="ap-cf" :model-value="state.colorFilter" :options="COLOR"
        @update:model-value="(v) => set('colorFilter', v, trf('Filter warna: {n}', { n: label(COLOR, v) }))" />
    </BlockCard>
    <BlockCard icon="drop" title="Saturasi warna" for-id="ap-sat">
      <BitsiSelect id="ap-sat" :model-value="state.saturation" :options="SAT"
        @update:model-value="(v) => set('saturation', v, trf('Saturasi warna: {n}', { n: label(SAT, v) }))" />
    </BlockCard>
    <BlockCard icon="guide" title="Penggaris baca" for-id="ap-rg">
      <BitsiSelect id="ap-rg" :model-value="state.readingGuide" :options="GUIDE"
        @update:model-value="(v) => set('readingGuide', v as never, trf('Penggaris baca: {n}', { n: label(GUIDE, v) }))" />
      <BitsiSelect id="ap-rh" aria-label="Tinggi penggaris baca" :model-value="String(state.guideHeight)" :options="GH"
        @update:model-value="(v) => set('guideHeight', parseInt(v, 10), trf('Tinggi penggaris {n} piksel', { n: v }))" />
      <Note>{{ $t('Mengikuti mouse/sentuhan dan fokus keyboard. Alt + Panah Atas/Bawah menggesernya.') }}</Note>
    </BlockCard>
  </GroupSection>
</template>
