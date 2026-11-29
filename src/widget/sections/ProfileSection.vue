<script setup lang="ts">
import { computed } from 'vue'
import { applyProfile, chooseManual, saveCustom } from '@/engine/actions'
import { PROFILES, state } from '@/engine/store'
import BlockCard from '../BlockCard.vue'
import BitsiSelect from '../BitsiSelect.vue'
import BitsiButton from '../BitsiButton.vue'

// "" (atur sendiri) tidak boleh menjadi nilai Select, jadi dipetakan ke "manual"
const options = computed(() => [
  { value: 'manual', label: 'Atur sendiri (tanpa profil)' },
  ...Object.keys(PROFILES).map(id => ({ value: id, label: PROFILES[id]!.n })),
  { value: 'custom', label: 'Profil saya', disabled: !state.customProfile },
])
const value = computed(() => state.profile || 'manual')
function pick(v: string) { if (v === 'manual') chooseManual(); else applyProfile(v) }
</script>

<template>
  <BlockCard icon="profile" title="Profil Pengguna" for-id="ap-profile">
    <BitsiSelect id="ap-profile" :model-value="value" :options="options" @update:model-value="pick" />
    <div class="mt-3 flex flex-wrap gap-2">
      <BitsiButton id="ap-profile-save" class="flex-auto" @click="saveCustom">{{ $t('Simpan pengaturan ini sebagai profil saya') }}</BitsiButton>
    </div>
  </BlockCard>
</template>
