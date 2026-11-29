<script setup lang="ts">
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { tr } from '@/engine/i18n'
import { ref, watch } from 'vue'
import { ui } from '@/engine/store'

// Pilihan bergaya BITSI (Select shadcn): tinggi 46px, bingkai 1.5px, latar lembut.
export interface Opt { value: string; label: string; disabled?: boolean; raw?: boolean }
const props = defineProps<{ id: string; modelValue: string; options: Opt[]; ariaLabel?: string; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()
const open = ref(false)
function onOpen(o: boolean) { open.value = o; ui.selectOpen = o; if (!o) ui.selectClosedAt = performance.now() }
// panel ditutup (Alt+Shift+A, Tab keluar, API) saat daftar masih terbuka: daftar ikut ditutup,
// kalau tidak daftar tertinggal melayang dan halaman terkunci (body pointer-events:none, aria-hidden)
watch(() => ui.open, (v) => { if (!v && open.value) onOpen(false) })
function labelOf(v: string) { const o = props.options.find(x => x.value === v); return o ? (o.raw ? o.label : tr(o.label)) : '' }
</script>

<template>
  <Select :open="open" :model-value="modelValue" :disabled="disabled" @update:open="onOpen" @update:model-value="(v) => emit('update:modelValue', String(v))">
    <SelectTrigger :id="id" tabindex="0" :aria-label="ariaLabel ? tr(ariaLabel) : undefined"
      class="mt-2.5 h-auto min-h-[46px] w-full rounded-xl border-[1.5px] border-[#7B8BA1] bg-soft px-3.5 py-2 text-left text-[15px] text-ink data-[size=default]:h-auto focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-cobalt focus-visible:outline-offset-3 focus-visible:ring-0 [&_svg]:size-[18px] [&_svg]:text-ink [&_svg]:opacity-100">
      <SelectValue>{{ labelOf(modelValue) }}</SelectValue>
    </SelectTrigger>
    <SelectContent position="popper" class="[filter:var(--bitsi-counter,none)] z-[2147483647] rounded-xl text-[15px]">
      <SelectItem v-for="o in options" :key="o.value" :value="o.value" :disabled="o.disabled" class="min-h-11 text-[15px]">
        {{ o.raw ? o.label : tr(o.label) }}
      </SelectItem>
    </SelectContent>
  </Select>
</template>
