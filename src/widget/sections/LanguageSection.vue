<script setup lang="ts">
import { computed } from 'vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { setLang, set, setTranslatePage } from '@/engine/actions'
import { LANGS, tr, trf } from '@/engine/i18n'
import { state, ui } from '@/engine/store'
import { acceptGoogle, builtinSupported, declineGoogle, googleTabUrl, pageSourceLang, restorePage, retryGoogle, syncTranslation, tx } from '@/engine/translate'
import BlockCard from '../BlockCard.vue'
import BitsiSelect from '../BitsiSelect.vue'
import BitsiButton from '../BitsiButton.vue'

const options = computed(() => [
  { value: 'auto', label: 'Otomatis / Auto', raw: true },
  ...Object.keys(LANGS).map(l => ({ value: l, label: LANGS[l]!, raw: true })),
])
const value = computed(() => (state.lang && LANGS[state.lang] ? state.lang : 'auto'))
const siteCodes = computed(() => Object.keys(ui.siteLangs))
const siteNames = computed(() => siteCodes.value.map(c => LANGS[c] || c).join(', '))
// pilihan bahasa berbeda dari bahasa asli halaman dan situs tidak punya versi bahasa itu: tawarkan terjemahan isi halaman
const differs = computed(() => state.lang !== 'auto' && state.lang !== pageSourceLang() && !(state.syncSiteLang && ui.siteLangs[state.lang]))
const sw = 'data-unchecked:bg-[#64748B] data-checked:bg-cobalt focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-cobalt focus-visible:outline-offset-3 focus-visible:ring-0'
function original() { setTranslatePage(false); restorePage() }
</script>

<template>
  <BlockCard icon="lang" title="Bahasa / Language" for-id="ap-lang">
    <BitsiSelect id="ap-lang" :model-value="value" :options="options" @update:model-value="setLang" />

    <!-- Situs dengan pengalih bahasa sendiri: BITSI dapat ikut mengganti bahasa situs -->
    <template v-if="siteCodes.length">
      <div class="mt-3 flex min-h-11 items-center justify-between gap-3 text-sm leading-[1.4]">
        <Label for="ap-synclang" class="flex-1 cursor-pointer py-1 font-medium">{{ tr('Ganti juga bahasa situs') }}</Label>
        <Switch id="ap-synclang" size="bitsi" tabindex="0" :model-value="state.syncSiteLang" :class="sw"
          @update:model-value="(v: boolean) => set('syncSiteLang', v)" />
      </div>
      <p class="mt-1 mb-0 text-[13px] leading-[1.45] text-mute">{{ trf('Situs ini menyediakan bahasa: {n}. BITSI dapat memakai pengalih bahasa milik situs.', { n: siteNames }) }}</p>
    </template>

    <!-- Terjemahan isi halaman (penerjemah bawaan peramban, atau Google dengan izin) -->
    <template v-if="differs">
      <div class="mt-3 flex min-h-11 items-center justify-between gap-3 text-sm leading-[1.4]">
        <Label for="ap-translate" class="flex-1 cursor-pointer py-1 font-medium">{{ tr('Terjemahkan juga isi halaman') }}</Label>
        <Switch id="ap-translate" size="bitsi" tabindex="0" :model-value="state.translatePage" :class="sw"
          @update:model-value="(v: boolean) => setTranslatePage(v)" />
      </div>

      <div v-if="state.translatePage" id="ap-translate-status" role="status" class="mt-1 text-[13px] leading-[1.45] text-[#475569]">
        <p v-if="tx.download >= 0" class="m-0">{{ trf('Mengunduh paket bahasa ke perangkat… {n}%', { n: tx.download }) }}</p>
        <p v-else-if="tx.busy" class="m-0">{{ trf('Menerjemahkan halaman… {d} dari {t}', { d: tx.done, t: tx.total }) }}</p>
        <p v-else-if="tx.active && tx.engine === 'builtin'" class="m-0">{{ tr('Halaman diterjemahkan oleh penerjemah bawaan peramban (diproses di perangkat Anda). Terjemahan mesin dapat keliru.') }}</p>
        <p v-else-if="tx.active && tx.engine === 'google'" class="m-0">{{ tr('Halaman diterjemahkan oleh Google Translate (teks halaman dikirim ke Google). Terjemahan mesin dapat keliru.') }}</p>
        <p v-if="tx.error" class="mt-1 mb-0 text-[#9a3412]">{{ tr(tx.error) }}</p>
      </div>

      <div v-if="state.translatePage && (tx.needGesture || tx.active)" class="mt-2 flex flex-wrap gap-2">
        <BitsiButton v-if="tx.needGesture" id="ap-translate-go" primary class="flex-auto" @click="syncTranslation(true)">{{ tr('Terjemahkan halaman') }}</BitsiButton>
        <BitsiButton v-if="tx.active" id="ap-translate-orig" class="flex-auto" @click="original">{{ tr('Tampilkan teks asli') }}</BitsiButton>
      </div>
      <p v-if="state.translatePage && tx.needGesture" class="mt-1.5 mb-0 text-[13px] leading-[1.45] text-[#475569]">{{ tr('Paket bahasa perlu diunduh sekali ke perangkat Anda.') }}</p>

      <!-- Google diblokir: jelaskan penyebab dan beri jalan lain -->
      <div v-if="state.translatePage && tx.googleFailed" class="mt-2 flex flex-wrap gap-2">
        <BitsiButton id="ap-gt-retry" class="flex-auto" @click="retryGoogle">{{ tr('Coba lagi') }}</BitsiButton>
        <a v-if="googleTabUrl(state.lang)" id="ap-gt-tab" :href="googleTabUrl(state.lang)" target="_blank" rel="noopener noreferrer"
          class="inline-flex min-h-[46px] flex-auto items-center justify-center rounded-[14px] bg-btn px-4 py-2 text-center text-[15px] leading-[1.2] font-bold text-cobalt hover:bg-btn-hover focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-cobalt focus-visible:outline-offset-3">{{ tr('Buka terjemahan Google di tab baru') }}</a>
      </div>
      <p v-if="state.translatePage && tx.googleFailed" class="mt-1.5 mb-0 text-[13px] leading-[1.45] text-[#475569]">{{ tr('Izinkan translate.google.com di pemblokir iklan, atau pakai Chrome/Edge versi baru yang punya penerjemah bawaan.') }}</p>

      <!-- peramban tanpa penerjemah bawaan: minta izin memakai Google Translate -->
      <Alert v-if="state.translatePage && tx.needConsent" id="ap-gt-consent" class="mt-3 rounded-xl border-[#e0c870] bg-[#fff8dc] p-3">
        <AlertDescription class="text-[13px] leading-[1.45] text-[#4d3800]">
          {{ tr('Peramban ini tidak memiliki penerjemah bawaan. Pakai Google Translate? Teks halaman akan dikirim ke server Google untuk diterjemahkan.') }}
          <span class="mt-2 flex flex-wrap gap-2">
            <BitsiButton id="ap-gt-yes" primary class="flex-auto" @click="acceptGoogle">{{ tr('Ya, pakai Google') }}</BitsiButton>
            <BitsiButton id="ap-gt-no" class="flex-auto" @click="declineGoogle">{{ tr('Tidak') }}</BitsiButton>
          </span>
        </AlertDescription>
      </Alert>
      <p v-if="!state.translatePage" class="mt-1 mb-0 text-[13px] leading-[1.45] text-[#475569]">{{ tr('Hanya menu yang berganti bahasa; isi halaman tetap dalam bahasa aslinya.') }}</p>
      <p v-else-if="!builtinSupported() && !tx.needConsent && !tx.active" class="mt-1 mb-0 text-[13px] leading-[1.45] text-[#475569]">{{ tr('Peramban ini tidak memiliki penerjemah bawaan.') }}</p>
    </template>
  </BlockCard>
</template>
