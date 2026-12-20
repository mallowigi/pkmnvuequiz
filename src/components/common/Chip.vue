<script setup lang="ts">
defineProps<{
  color?: string;
  textColor?: string;
}>();
</script>

<template>
  <span
    class="chip"
    :style="{
      '--chip-color': color,
      '--chip-text': textColor,
    }"
  >
    <slot />
  </span>
</template>

<style scoped>
.chip {
  display: inline-block;
  padding: 5px 12px;
  border-radius: 16px;
  background: var(--chip-color, var(--primary));
  color: var(--chip-text, white);
  font-size: 13px;
  white-space: nowrap;
}
</style>
