<script setup lang="ts">
import { set } from '@/engine/actions'
import { tr, trf } from '@/engine/i18n'
import { state } from '@/engine/store'
import GroupSection from '../GroupSection.vue'
import ToggleCard from '../ToggleCard.vue'
import BlockCard from '../BlockCard.vue'
import BitsiSelect from '../BitsiSelect.vue'
import Note from '../Note.vue'

const SIZE = [{ value: '0', label: 'Mati' }, { value: '48', label: 'Besar (48 px)' }, { value: '72', label: 'Sangat besar (72 px)' }]
const COLOR = [{ value: 'black', label: 'Hitam' }, { value: 'white', label: 'Putih' }, { value: 'yellow', label: 'Kuning' }]
const coarse = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches
const label = (list: { value: string; label: string }[], v: string) => tr(list.find(o => o.value === v)?.label || v)
</script>

<template>
  <GroupSection id="ap-hl-h" title="Penyorot dan kursor">
    <template #grid>
      <ToggleCard id="hlh" label="Sorot judul" state-key="hlHeadings" />
      <ToggleCard id="hll" label="Sorot tautan" state-key="hlLinks" />
    </template>
    <BlockCard icon="cursor" title="Kursor besar">
      <BitsiSelect id="ap-cursize" aria-label="Kursor besar" :disabled="coarse" :model-value="String(state.cursorSize)" :options="SIZE"
        @update:model-value="(v) => set('cursorSize', parseInt(v, 10), trf('Ukuran kursor: {n}', { n: label(SIZE, v) }))" />
      <BitsiSelect id="ap-curcolor" aria-label="Warna kursor" :disabled="coarse" :model-value="state.cursorColor" :options="COLOR"
        @update:model-value="(v) => set('cursorColor', v, trf('Warna kursor: {n}', { n: label(COLOR, v) }))" />
      <Note>{{ coarse ? $t('Kursor besar tidak berlaku pada layar sentuh.') : $t('Kursor besar bekerja pada peramban desktop; ukuran penunjuk juga dapat diatur di pengaturan sistem operasi.') }}</Note>
    </BlockCard>
  </GroupSection>
</template>
