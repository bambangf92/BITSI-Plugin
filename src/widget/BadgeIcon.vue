<script setup lang="ts">
import SvgIcon from './SvgIcon.vue'
defineProps<{ name: string; on?: boolean }>()
</script>

<template>
  <!-- lencana ikon kartu (40x40, sudut 14px); warna berubah saat sakelar aktif -->
  <span aria-hidden="true"
    :class="['grid size-10 flex-none place-items-center rounded-[14px] text-[#111]', on ? 'bg-tile-on' : 'bg-tile']">
    <SvgIcon :name="name" class="size-[22px]" />
  </span>
</template>
