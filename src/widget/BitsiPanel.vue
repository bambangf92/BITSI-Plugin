<script setup lang="ts">
import { computed } from 'vue'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { resetAll } from '@/engine/actions'
import { ui } from '@/engine/store'
import logo from './assets/bitsi-logo.png?inline'
import resetIcon from './assets/ikon-reset.png?inline'
import SvgIcon from './SvgIcon.vue'
import BitsiButton from './BitsiButton.vue'
import LanguageSection from './sections/LanguageSection.vue'
import ProfileSection from './sections/ProfileSection.vue'
import TextSizeSection from './sections/TextSizeSection.vue'
import DisplaySection from './sections/DisplaySection.vue'
import HighlightSection from './sections/HighlightSection.vue'
import SimpleSection from './sections/SimpleSection.vue'
import TtsSection from './sections/TtsSection.vue'
import MoreSection from './sections/MoreSection.vue'

const emit = defineEmits<{ close: [] }>()
// posisi panel mengikuti posisi tombol menu
const posStyle = computed(() => {
  const s: Record<string, string> = {}
  const left = ui.pos === 'bl' || ui.pos === 'tl', top = ui.pos === 'tr' || ui.pos === 'tl'
  s[left ? 'left' : 'right'] = '16px'
  // ui.off: geseran tombol (ke atas di posisi bawah, ke bawah di posisi atas)
  if (top) s.top = `calc(84px + ${ui.off}px)`
  else s.bottom = `calc(84px + ${ui.off}px)`
  s.maxHeight = `calc(100vh - 110px - ${ui.off}px)`
  s['--ap-off'] = `${ui.off}px`
  return s
})
</script>

<template>
  <div id="ap-panel" class="ap-panel fixed z-[2147483647] flex w-[min(420px,calc(100vw-32px))] flex-col overflow-hidden rounded-3xl bg-white text-ink shadow-panel max-[480px]:max-h-[min(calc(100vh-110px-var(--ap-off,0px)),68vh)]! [@media(max-height:340px)]:top-2! [@media(max-height:340px)]:bottom-2! [@media(max-height:340px)]:max-h-none!"
    role="dialog" :aria-label="$t('Menu aksesibilitas BITSI')" :style="posStyle">
    <!-- kepala panel: kobalt, logo, Reset, tutup -->
    <div class="flex flex-none items-start justify-between gap-3 bg-cobalt py-[18px] pr-4 pl-[22px] text-white max-[480px]:py-3 max-[480px]:pr-3 max-[480px]:pl-4 [@media(max-height:520px)]:py-2 [@media(max-height:520px)]:pr-2.5 [@media(max-height:520px)]:pl-4">
      <div class="flex min-w-0 items-center gap-3">
        <img :src="logo" alt="" width="48" height="48" class="block size-12 flex-none rounded-xl shadow-[0_0_0_2px_rgba(255,255,255,.9)] [@media(max-height:340px)]:size-8">
        <div class="min-w-0">
          <h2 id="ap-title" class="m-0 flex flex-wrap items-baseline gap-x-2.5 text-[19px] leading-[1.25] font-bold text-white">
            <span class="text-[22px] font-extrabold tracking-[.14em] [@media(max-height:340px)]:text-lg">BITSI</span>
          </h2>
          <p class="mt-0.5 mb-0 text-xs leading-[1.3] text-head-sub max-[480px]:[@media(max-height:640px)]:hidden [@media(max-height:520px)]:hidden">{{ $t('Bantuan Interaksi Teknologi Setara dan Inklusif') }}</p>
          <p v-show="ui.fromSystem" id="ap-note" class="mt-[3px] mb-0 text-[13px] text-head-sub max-[480px]:[@media(max-height:640px)]:hidden [@media(max-height:520px)]:hidden">{{ $t('Pengaturan awal mengikuti preferensi perangkat Anda.') }}</p>
        </div>
      </div>
      <div class="flex flex-none gap-2">
        <Tooltip>
          <TooltipTrigger as-child>
            <button type="button" tabindex="0" class="ap-reset grid size-11 flex-none cursor-pointer place-items-center rounded-[14px] border-0 bg-white p-[5px] hover:bg-[#E8EEF9] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-white focus-visible:outline-offset-2"
              :aria-label="$t('Reset semua pengaturan')" @click="resetAll">
              <img :src="resetIcon" alt="" aria-hidden="true" draggable="false" class="pointer-events-none block size-full">
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" class="[filter:var(--bitsi-counter,none)] z-[2147483647]">{{ $t('Reset semua pengaturan') }}</TooltipContent>
        </Tooltip>
        <button type="button" tabindex="0" class="ap-x grid size-11 flex-none cursor-pointer place-items-center rounded-[14px] border-0 bg-white/16 p-0 text-white hover:bg-white/26 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-white focus-visible:outline-offset-2"
          :aria-label="$t('Tutup menu')" @click="emit('close')">
          <SvgIcon name="close" class="size-[22px]" />
        </button>
      </div>
    </div>

    <!-- isi panel -->
    <ScrollArea class="ap-body min-h-0 flex-1 overflow-hidden bg-soft flex flex-col [&>[data-slot=scroll-area-viewport]]:h-auto [&>[data-slot=scroll-area-viewport]]:min-h-0 [&>[data-slot=scroll-area-viewport]]:flex-1">
      <div class="flex flex-col gap-4 p-3.5 max-[480px]:gap-3.5 max-[480px]:p-3">
        <LanguageSection />
        <ProfileSection />
        <TextSizeSection />
        <DisplaySection />
        <HighlightSection />
        <SimpleSection />
        <TtsSection />
        <MoreSection />
      </div>
    </ScrollArea>

    <!-- kaki panel tetap -->
    <div class="flex flex-none gap-2.5 bg-white px-3.5 py-3 shadow-foot max-[480px]:px-3 max-[480px]:py-2 [@media(max-height:520px)]:py-1.5 [@media(max-height:340px)]:hidden">
      <BitsiButton primary class="flex-1" @click="emit('close')">{{ $t('Tutup') }}</BitsiButton>
    </div>
  </div>
</template>
