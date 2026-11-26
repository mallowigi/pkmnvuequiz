<script setup lang="ts">
import { computed, onMounted, watch, ref } from 'vue';

import { usePlaySounds } from '@/composables/usePlaySounds.ts';
import { useWanderingSprite } from '@/composables/useWanderingSprite.ts';
import { getAnimation } from '@/data/wanderingSprites.ts';
import { usePkmnData } from '@/stores/usePkmnStore.ts';
import { type WanderingAnimation } from '@/types.ts';

const props = defineProps<{
  spriteId: string;
  active: boolean;
}>();

const SLOWDOWN = 1.5;

const { playPokemonCry } = usePlaySounds();
const { findPokemon } = usePkmnData();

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

// Each sprite wanders on its own. The margin keeps the whole sprite inside the viewport.
const { wanderingState, startWandering, resumeWandering, stopWandering } = useWanderingSprite({
  margin: Math.max(animation.frameWidth, animation.frameHeight),
});

let started = false;

const hasReaction = ref(false);

const start = () => {
  if (started) {
    resumeWandering();
  } else {
    startWandering();
    started = true;
  }
};

onMounted(() => {
  if (props.active) start();
});

watch(
  () => props.active,
  (isActive) => (isActive ? start() : stopWandering()),
);

const spriteRow = computed(() => {
  const directionIndex = wanderingState.direction;
  return directionIndex * animation.frameHeight;
});

const paused = computed(() => !wanderingState.isMoving);

const respond = () => {
  const foundPokemon = findPokemon(props.spriteId);
  if (foundPokemon) {
    playPokemonCry(foundPokemon.dexNum);
    hasReaction.value = true;

    setTimeout(() => {
      hasReaction.value = false;
    }, 3000);
  }
};
</script>

<template>
  <div
    class="sprite"
    :class="{ paused: paused }"
    @click="respond"
    :style="{
      transform: `translate(${wanderingState.position.x}px, ${wanderingState.position.y}px)`,
      transition: `transform ${wanderingState.legDuration}ms linear`,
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
    >
      Yo!
    </div>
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

.reaction {
  position: absolute;
  top: -1.5rem;
  left: 50%;
  transform: translateX(-50%);
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 0.2rem 0.5rem;
  border-radius: 0.3rem;
}
</style>
