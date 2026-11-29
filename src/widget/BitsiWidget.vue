<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref } from 'vue'
import { TooltipProvider } from '@/components/ui/tooltip'
import { curLang } from '@/engine/i18n'
import { ui } from '@/engine/store'
import fabImg from './assets/ikon-menu.webp?inline'
import BitsiPanel from './BitsiPanel.vue'
import { PORTAL_KEY } from './portal'

// Akar menu BITSI (di dalam Shadow DOM). Perilaku keyboard sama dengan versi lama:
// dialog non-modal, Escape menutup, Alt+Shift+A membuka/menutup, Tab keluar menutup menu (WCAG 2.4.11).
const props = defineProps<{ host: HTMLElement }>()
const portal = ref<HTMLElement | null>(null)
provide(PORTAL_KEY, portal)
const fab = ref<HTMLButtonElement | null>(null)

// Saat <html> diberi filter (mode gelap metode filter, atau koreksi buta warna di Safari/Firefox), menu ikut terkena.
// Filter kebalikannya (--bitsi-counter, dipasang effects.ts pada host) diterapkan per elemen, bukan pada pembungkus,
// agar posisi fixed tetap benar. Kelasnya: [filter:var(--bitsi-counter,none)] pada tombol, panel, daftar pilihan, tooltip.
const fabStyle = computed(() => {
  const left = ui.pos === 'bl' || ui.pos === 'tl', top = ui.pos === 'tr' || ui.pos === 'tl'
  return { [left ? 'left' : 'right']: '16px', [top ? 'top' : 'bottom']: top ? '16px' : `calc(16px + ${ui.off}px)` }
})

function openPanel() {
  ui.open = true
  nextTick(() => {
    const first = props.host.shadowRoot?.querySelector<HTMLElement>('.ap-body button, .ap-body [role=combobox], .ap-body input')
    first?.focus()
  })
}
function closePanel(keepFocus = false) {
  ui.open = false
  if (!keepFocus) fab.value?.focus()
}
function toggle() { ui.open ? closePanel() : openPanel() }

let lastKeyWasTab = false
function onKey(e: KeyboardEvent) {
  lastKeyWasTab = e.key === 'Tab'
  if (e.key === 'Escape' && ui.open) {
    // daftar pilihan yang sedang terbuka ditutup lebih dulu oleh komponennya sendiri
    if (ui.selectOpen || performance.now() - ui.selectClosedAt < 120 || props.host.shadowRoot?.querySelector('[data-slot=select-content]')) return
    const ae = document.activeElement
    closePanel(!!ae && ae !== document.body && ae !== props.host)
    return
  }
  if (e.altKey && e.shiftKey && (e.key === 'A' || e.key === 'a' || e.code === 'KeyA')) { e.preventDefault(); toggle() }
}
function onPointer() { lastKeyWasTab = false }
function onFocusIn(e: FocusEvent) {
  const t = e.target as Node | null
  if (ui.open && lastKeyWasTab && t && t !== document.body && t !== props.host && !props.host.contains(t)) closePanel(true)
}
onMounted(() => {
  document.addEventListener('keydown', onKey)
  document.addEventListener('pointerdown', onPointer, true)
  document.addEventListener('focusin', onFocusIn, true)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  document.removeEventListener('pointerdown', onPointer, true)
  document.removeEventListener('focusin', onFocusIn, true)
})
defineExpose({ openPanel, closePanel })
</script>

<template>
  <TooltipProvider :delay-duration="400">
    <div class="ap-root notranslate" translate="no" :lang="curLang" :data-pos="ui.pos">
      <button ref="fab" type="button" tabindex="0"
        class="ap-fab [filter:var(--bitsi-counter,none)] fixed z-[2147483646] block size-14 cursor-pointer overflow-hidden rounded-[20%] border-0 bg-transparent p-0 text-white shadow-fab hover:[filter:var(--bitsi-counter,)_brightness(1.1)] focus-visible:shadow-[0_0_0_3px_#fff,0_0_0_6px_#0D47A1,0_0_0_9px_#fff] focus-visible:outline-none"
        :style="fabStyle" :aria-label="$t('Menu aksesibilitas BITSI (Alt+Shift+A)')" :aria-expanded="ui.open ? 'true' : 'false'"
        aria-controls="ap-panel" @click="toggle">
        <img :src="fabImg" alt="" aria-hidden="true" width="56" height="56" draggable="false" class="pointer-events-none block size-full rounded-[inherit]">
      </button>
      <BitsiPanel :hidden="!ui.open" class="[filter:var(--bitsi-counter,none)]" @close="closePanel()" />
      <div class="ap-status absolute -left-[9999px]" role="status" aria-live="polite">{{ ui.status }}</div>
      <!-- wadah portal untuk daftar pilihan dan tooltip (tetap di dalam Shadow DOM) -->
      <div ref="portal" class="ap-portal" />
    </div>
  </TooltipProvider>
</template>
