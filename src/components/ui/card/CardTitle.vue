<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from 'cn'

// `as` ditambahkan (seperti Card.vue) agar judul kartu dapat berupa heading asli (h2/h3) untuk pembaca layar.
const props = withDefaults(defineProps<{
  class?: HTMLAttributes['class']
  as?: string
}>(), {
  as: 'div',
})
</script>

<template>
  <component
    :is="as"
    data-slot="card-title"
    :class="cn('text-base leading-snug font-medium group-data-[size=sm]/card:text-sm cn-font-heading', props.class)"
  >
    <slot />
  </component>
</template>
