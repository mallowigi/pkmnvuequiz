<script setup lang="ts">
import { useDocumentVisibility } from '@vueuse/core';
import { computed } from 'vue';

import WalkingSprite from '@/components/background/WalkingSprite.vue';
import { toSpriteKey } from '@/data/wanderingSprites.ts';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { usePokemons } from '@/stores/usePokemons.ts';
import { useTypingSurvival } from '@/stores/useTypingSurvival.ts';
const { flowState } = useGameFlow();
const { typingState, removePokemon } = useTypingSurvival();
const visibility = useDocumentVisibility();
const { getStatus } = usePokemons();

const active = computed(() => {
  return typingState.isTypingMode && !flowState.isPaused && visibility.value === 'visible';
});

const hidden = computed(() => {
  if (flowState.gameSelectionState) return true;

  return !typingState.isTypingMode;
});
</script>

<template>
  <div
    class="wanderers hide-mobile"
    v-if="!hidden"
    v-show="!flowState.isPaused"
  >
    <WalkingSprite
      v-for="poke in typingState.visiblePokemon"
      :key="poke.id"
      :active="active"
      movement="cross"
      :sprite-id="toSpriteKey(poke.id, getStatus(poke).isShiny)"
      @escape="removePokemon(poke)"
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
  z-index: 3;
  pointer-events: none;
}
</style>
