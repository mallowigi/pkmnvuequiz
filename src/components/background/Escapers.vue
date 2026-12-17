<script setup lang="ts">
import { useDocumentVisibility } from '@vueuse/core';
import { computed, shallowRef } from 'vue';

import WalkingSprite from '@/components/background/WalkingSprite.vue';
import FloatingText from '@/components/header/FloatingText.vue';
import type { DexEntry } from '@/composables/useCurrentDex.ts';
import { usePlaySounds } from '@/composables/usePlaySounds.ts';
import { toSpriteKey } from '@/data/wanderingSprites.ts';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { usePokemons } from '@/stores/usePokemons.ts';
import { useTypingSurvival } from '@/stores/useTypingSurvival.ts';
import type { PokemonInfo } from '@/types.ts';
const { flowState } = useGameFlow();
const { typingState, escapePokemon } = useTypingSurvival();
const visibility = useDocumentVisibility();
const { getStatus } = usePokemons();
const { playFailSound } = usePlaySounds();

const found = shallowRef<Element | null>(null);

const onEscape = (poke: DexEntry) => {
  if (escapePokemon(poke)) {
    playFailSound();
  }
};

const active = computed(() => {
  return typingState.isTypingMode && !flowState.isPaused && visibility.value === 'visible';
});

const hidden = computed(() => {
  if (flowState.gameSelectionState || flowState.isEnded) return true;

  return !typingState.isTypingMode;
});

const freezeCrossing = (el: Element) => {
  if (!(el instanceof HTMLElement)) return;
  const position = getComputedStyle(el).transform;
  el.style.setProperty('--catch-position', position);
  el.style.transition = 'none';
  el.style.transform = position;
  found.value = el;
};
</script>

<template>
  <div
    class="wanderers hide-mobile"
    v-if="!hidden"
    v-show="!flowState.isPaused"
  >
    <TransitionGroup
      name="pop"
      type="animation"
      @before-leave="freezeCrossing"
    >
      <WalkingSprite
        v-for="poke in typingState.visiblePokemon"
        :key="poke.id"
        :active="active"
        movement="cross"
        :sprite-id="toSpriteKey(poke.id, getStatus(poke as PokemonInfo).isShiny)"
        @escape="onEscape(poke)"
      />
    </TransitionGroup>

    <FloatingText :target="found" />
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

@keyframes pop {
  from {
    transform: var(--catch-position) translateY(0) rotate(0);
  }
  55% {
    opacity: 1;
    transform: var(--catch-position) translateY(-32px) rotate(200deg);
  }
  to {
    opacity: 0;
    transform: var(--catch-position) translateY(-16px) rotate(360deg);
  }
}

.wanderers .pop-leave-active {
  animation: pop 0.6s ease-out forwards;
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .wanderers .pop-leave-active {
    animation: none;
  }
}
</style>
