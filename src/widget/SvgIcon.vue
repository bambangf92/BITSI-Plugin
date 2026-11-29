<script setup lang="ts">
import { ICONS } from './icons'
const props = defineProps<{ name: string }>()
const paths = () => ICONS[props.name] || ICONS.profile!
</script>

<template>
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor"
    stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path v-for="(d, i) in paths()" :key="i" :d="d" />
  </svg>
</template>
