<script setup lang="ts">
defineProps<{ id?: string }>()
</script>

<template>
  <p :id="id" class="mt-2.5 mb-0 text-[13px] leading-[1.45] text-mute"><slot /></p>
</template>
