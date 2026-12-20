<script setup lang="ts">
import { useDocumentVisibility } from '@vueuse/core';
import { computed } from 'vue';

import WalkingSprite from '@/components/background/WalkingSprite.vue';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { useSettings } from '@/stores/useSettings.ts';
import { useWanderers } from '@/stores/useWanderers.ts';

const { wanderersState } = useWanderers();
const { flowState } = useGameFlow();
const { settingsState } = useSettings();
const visibility = useDocumentVisibility();

const active = computed(() => {
  return settingsState.withWanderers && !flowState.isPaused && visibility.value === 'visible';
});

const hidden = computed(() => {
  if (flowState.gameSelectionState) return true;

  return !settingsState.withWanderers;
});
</script>

<template>
  <div
    class="wanderers hide-mobile"
    v-if="!hidden"
    v-show="!flowState.isPaused"
  >
    <WalkingSprite
      v-for="spriteId in wanderersState.wanderers"
      :key="spriteId"
      :active="active"
      :sprite-id="spriteId"
    />
  </div>
</template>

<style scoped>
.wanderers {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}
</style>
