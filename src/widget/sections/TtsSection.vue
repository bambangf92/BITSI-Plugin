<script setup lang="ts">
import { set } from '@/engine/actions'
import { tr, trf } from '@/engine/i18n'
import { state, ui } from '@/engine/store'
import { ttsPauseToggle, ttsStart, ttsStop, ttsSupported } from '@/engine/tts'
import GroupSection from '../GroupSection.vue'
import BlockCard from '../BlockCard.vue'
import BitsiSelect from '../BitsiSelect.vue'
import BitsiButton from '../BitsiButton.vue'
import Note from '../Note.vue'

const rates = () => [0.5, 0.75, 1, 1.25, 1.5].map(r => ({ value: String(r), label: trf('Kecepatan {n}x', { n: r }), raw: true }))
</script>

<template>
  <GroupSection id="ap-tts-h" title="Teks ke suara (teks terpilih atau isi halaman)">
    <BlockCard icon="tts" title="Teks ke suara">
      <Note id="ap-ttshint">{{ $t('(Silakan blok tulisan yang ingin Anda dengarkan, lalu klik "Baca")') }}</Note>
      <div class="mt-3 flex flex-wrap gap-2">
        <BitsiButton id="ap-tts-play" primary class="flex-auto" :disabled="!ttsSupported" @mousedown.prevent @click="ttsStart">{{ $t('Baca') }}</BitsiButton>
        <BitsiButton id="ap-tts-pause" class="flex-auto" :disabled="!ui.ttsActive" @click="ttsPauseToggle">{{ $t(ui.ttsPaused ? 'Lanjut' : 'Jeda') }}</BitsiButton>
        <BitsiButton id="ap-tts-stop" class="flex-auto" :disabled="!ui.ttsActive" @click="ttsStop(false)">{{ $t('Stop') }}</BitsiButton>
      </div>
      <BitsiSelect id="ap-rate" aria-label="Kecepatan teks ke suara" :disabled="!ttsSupported" :model-value="String(state.ttsRate)" :options="rates()"
        @update:model-value="(v) => set('ttsRate', parseFloat(v), trf('Kecepatan baca {n} kali', { n: v }))" />
      <Note id="ap-voicenote">{{ ttsSupported ? (ui.voiceNote ? tr(ui.voiceNote) : '') : $t('Peramban ini tidak mendukung teks ke suara.') }}</Note>
    </BlockCard>
  </GroupSection>
</template>
