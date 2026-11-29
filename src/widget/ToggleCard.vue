<script setup lang="ts">
import { computed } from 'vue'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { toggle } from '@/engine/actions'
import { tr } from '@/engine/i18n'
import { state, type State } from '@/engine/store'
import BadgeIcon from './BadgeIcon.vue'

// Kartu sakelar: Card + Switch + Label shadcn. Seluruh kartu dapat diklik (label diperluas menutupi kartu),
// sama seperti versi lama.
const props = defineProps<{ id: string; label: string; stateKey: keyof State; disabled?: boolean }>()
const on = computed(() => !!state[props.stateKey])
function change(v: boolean) { toggle(props.stateKey, props.label, v) }
</script>

<template>
  <Card
    :class="['relative gap-3 rounded-[18px] p-[14px] shadow-soft ring-0', on ? 'bg-card-on' : 'bg-white', disabled ? 'opacity-60' : '']">
    <div class="flex items-center justify-between gap-2">
      <BadgeIcon :name="id" :on="on" />
      <Switch :id="'ap-' + id" size="bitsi" tabindex="0" :model-value="on" :disabled="disabled"
        class="relative z-[1] data-unchecked:bg-[#64748B] data-checked:bg-cobalt focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-cobalt focus-visible:outline-offset-3 focus-visible:ring-0"
        @update:model-value="change" />
    </div>
    <Label :for="'ap-' + id"
      class="block cursor-pointer text-sm leading-[1.35] font-semibold text-ink after:absolute after:inset-0 after:rounded-[18px] after:content-['']">
      {{ tr(label) }}
    </Label>
  </Card>
</template>
