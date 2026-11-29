<script setup lang="ts">
import { GLOSSARY } from '@/engine/config'
import { ui } from '@/engine/store'
import GroupSection from '../GroupSection.vue'
import ToggleCard from '../ToggleCard.vue'
import Note from '../Note.vue'
import { Card } from '@/components/ui/card'
</script>

<template>
  <GroupSection id="ap-simple-h" title="Bahasa sederhana">
    <template #grid>
      <ToggleCard id="simple" label="Tampilan sederhana (satu kolom, sembunyikan sidebar)" state-key="simpleView" />
      <ToggleCard id="long" label="Tandai paragraf berkalimat panjang" state-key="longSentences" />
      <ToggleCard id="gloss" label="Penjelasan istilah sulit" state-key="glossary" :disabled="!GLOSSARY" />
    </template>
    <Card class="block gap-0 rounded-[18px] bg-white p-4 pt-1.5 shadow-soft ring-0">
      <Note v-if="!GLOSSARY">{{ $t('Penjelasan istilah belum tersedia: pemilik situs belum menyediakan glosarium.') }}</Note>
      <Note id="ap-simple-sum">{{ ui.simpleSummary }}</Note>
      <Note>{{ $t('Widget tidak menulis ulang teks; penyederhanaan isi tetap tugas penulis konten.') }}</Note>
    </Card>
  </GroupSection>
</template>
