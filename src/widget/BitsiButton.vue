<script setup lang="ts">
import { Button } from '@/components/ui/button'
// Tombol bergaya BITSI (Button shadcn): min 46px, sudut 14px, tebal 15px.
defineProps<{ primary?: boolean }>()
</script>

<template>
  <Button tabindex="0"
    :class="['h-auto min-h-[46px] min-w-[46px] rounded-[14px] border-0 px-4 py-2 text-[15px] leading-[1.2] font-bold whitespace-normal focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-cobalt focus-visible:outline-offset-3 focus-visible:ring-0 disabled:opacity-50',
      primary ? 'bg-cobalt text-white hover:bg-cobalt-dark' : 'bg-btn text-cobalt hover:bg-btn-hover']">
    <slot />
  </Button>
</template>
