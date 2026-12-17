<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch, ref } from 'vue';

import { useCrossingSprite } from '@/composables/useCrossingSprite.ts';
import { usePlaySounds } from '@/composables/usePlaySounds.ts';
import { useWanderingSprite } from '@/composables/useWanderingSprite.ts';
import { getAnimation } from '@/data/wanderingSprites.ts';
import { usePkmnData } from '@/stores/usePkmnStore.ts';
import { useTypingSurvival } from '@/stores/useTypingSurvival.ts';
import { type WanderingAnimation } from '@/types.ts';

const props = defineProps<{
  spriteId: string;
  active: boolean;
}>();

const SLOWDOWN = 1.5;

const { playPokemonCry } = usePlaySounds();
const { findPokemon } = usePkmnData();
const { typingState, removePokemon } = useTypingSurvival();

const getWalkCycleMs = (animation: WanderingAnimation) => {
  const sumTicks = animation.durations.reduce((acc, duration) => acc + duration, 0);
  const milliseconds = sumTicks * (1000 / 60); // Convert ticks to milliseconds (assuming 60 ticks per second)

  return milliseconds * SLOWDOWN;
};

const getWanderingSprite = (spriteKey: string) => {
  return `assets/sprites/walking/${spriteKey}.png`;
};

const animation = getAnimation(props.spriteId)!;
const sprite = getWanderingSprite(props.spriteId);

const frames = animation.durations.length;
const sheetWidth = frames * animation.frameWidth;
const duration = getWalkCycleMs(animation);

const REACTION_SIZE = 16;
const REACTION_COUNT = 11;
const REACTION_FRAMES = 2;

const reactionRow = ref(0);
let reactionTimer: ReturnType<typeof setTimeout> | undefined;

// Each sprite wanders on its own. The margin keeps the whole sprite inside the viewport.
const { wanderingState, startWandering, resumeWandering, stopWandering } = useWanderingSprite({
  margin: Math.max(animation.frameWidth, animation.frameHeight),
});

const { crossingState, startCrossing, stopCrossing, resumeCrossing } = useCrossingSprite({
  margin: Math.max(animation.frameWidth, animation.frameHeight),
  onEscape: () => {
    const foundPokemon = findPokemon(props.spriteId);
    if (foundPokemon) {
      removePokemon(foundPokemon);
    }
  },
});

const startMoving = () => {
  if (typingState.isTypingMode) {
    startCrossing();
  } else {
    startWandering();
  }
};

const stopMoving = () => {
  if (typingState.isTypingMode) {
    stopCrossing();
  } else {
    stopWandering();
  }
};

const resumeMoving = () => {
  if (typingState.isTypingMode) {
    resumeCrossing();
  } else {
    resumeWandering();
  }
};

let started = false;

const hasReaction = ref(false);

const start = () => {
  if (started) {
    resumeMoving();
  } else {
    startMoving();
    started = true;
  }
};

onMounted(() => {
  if (props.active) start();
});

watch(
  () => props.active,
  (isActive) => (isActive ? start() : stopMoving()),
);

const spriteRow = computed(() => {
  if (typingState.isTypingMode) {
    const directionIndex = crossingState.direction;
    return directionIndex * animation.frameHeight;
  } else {
    const directionIndex = wanderingState.direction;
    return directionIndex * animation.frameHeight;
  }
});

const paused = computed(() => {
  if (typingState.isTypingMode) {
    return !crossingState.isMoving;
  }
  return !wanderingState.isMoving;
});

const respond = () => {
  const pokemonId = props.spriteId.replace(/-shiny$/, '');
  const foundPokemon = findPokemon(pokemonId);

  if (foundPokemon) {
    playPokemonCry(foundPokemon.dexNum);
    reactionRow.value = Math.floor(Math.random() * REACTION_COUNT);
    hasReaction.value = true;

    clearTimeout(reactionTimer);
    reactionTimer = setTimeout(() => {
      hasReaction.value = false;
    }, 3000);
  }
};

onUnmounted(() => {
  clearTimeout(reactionTimer);
});

const state = computed(() => {
  if (typingState.isTypingMode) {
    return crossingState;
  } else {
    return wanderingState;
  }
});
</script>

<template>
  <div
    class="sprite"
    :class="{ paused: paused }"
    @click="respond"
    :style="{
      transform: `translate(${state.position.x}px, ${state.position.y}px)`,
      transition: `transform ${state.legDuration}ms linear`,
      backgroundImage: `url(${sprite})`,
      width: `${animation.frameWidth}px`,
      height: `${animation.frameHeight}px`,
      '--frames': frames,
      '--duration': `${duration}ms`,
      '--sheet-width': `${sheetWidth}px`,
      '--sprite-row': `${spriteRow}px`,
    }"
  >
    <div
      v-if="hasReaction"
      class="reaction"
      :style="{
        '--reaction-row': `${reactionRow * REACTION_SIZE}px`,
        '--reaction-sheet-width': `${REACTION_FRAMES * REACTION_SIZE}px`,
        '--reaction-frames': REACTION_FRAMES,
      }"
    />
  </div>
</template>

<style scoped>
@keyframes walk {
  to {
    background-position-x: calc(-1 * var(--sheet-width));
  }
}

.sprite {
  position: absolute;
  top: 0;
  left: 0;
  background-position-y: calc(-1 * var(--sprite-row));
  background-repeat: no-repeat;
  animation: walk var(--duration) steps(var(--frames)) infinite;
  scale: 1.3;
  pointer-events: auto;
  cursor: pointer;

  &.paused {
    animation: none;
  }
}

@keyframes react {
  to {
    background-position-x: calc(-1 * var(--reaction-sheet-width));
  }
}

.reaction {
  background-image: url('/assets/sprites/emotions.png');
  background-position-y: calc(-1 * var(--reaction-row));
  background-repeat: no-repeat;
  image-rendering: pixelated;
  width: 16px;
  height: 16px;
  position: absolute;
  scale: 1.2;
  top: -18px;
  left: 50%;
  transform: translateX(-50%);
  pointer-events: none;
  animation: react 600ms steps(var(--reaction-frames)) infinite;
}
</style>
