<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch, ref } from 'vue';

import { usePlaySounds } from '@/composables/usePlaySounds.ts';
import { type MovementMode, useSpriteMovement } from '@/composables/useSpriteMovement.ts';
import { getAnimation } from '@/data/wanderingSprites.ts';
import { usePkmnData } from '@/stores/usePkmnStore.ts';
import { type WanderingAnimation } from '@/types.ts';

const props = withDefaults(
  defineProps<{
    spriteId: string;
    active: boolean;
    movement?: MovementMode;
  }>(),
  { movement: 'wander' },
);

const emit = defineEmits<{
  escape: [];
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

const REACTION_SIZE = 16;
const REACTION_COUNT = 11;
const REACTION_FRAMES = 2;

const reactionRow = ref(0);
let reactionTimer: ReturnType<typeof setTimeout> | undefined;

// The margin keeps the whole sprite inside the viewport.
const movement = useSpriteMovement(props.movement, {
  margin: Math.max(animation.frameWidth, animation.frameHeight),
  onEscape: () => emit('escape'),
});

let started = false;

const hasReaction = ref(false);

const start = () => {
  if (started) {
    movement.resume();
  } else {
    movement.start();
    started = true;
  }
};

onMounted(() => {
  if (props.active) start();
});

watch(
  () => props.active,
  (isActive) => (isActive ? start() : movement.pause()),
);

const spriteRow = computed(() => movement.state.direction * animation.frameHeight);

const paused = computed(() => !movement.state.isMoving);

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
</script>

<template>
  <div
    class="sprite"
    :class="{
      paused: paused,
      escaping: movement.state.isEscaping,
      crossing: props.movement === 'cross',
    }"
    @click="respond"
    :style="{
      translate: `${movement.state.position.x}px ${movement.state.position.y}px`,
      transition: `translate ${movement.state.legDuration}ms linear`,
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
  scale: 1.5;
  pointer-events: auto;
  cursor: pointer;
  -webkit-font-smoothing: subpixel-antialiased;
}

.sprite.paused {
  animation: none;
}

.sprite.crossing {
  scale: 2;
}

.sprite.escaping {
  animation:
    walk var(--duration) steps(var(--frames)) infinite,
    danger 0.6s ease-in-out infinite alternate;
}

.sprite.escaping.paused {
  animation: danger 0.6s ease-in-out infinite alternate;
}

@keyframes danger {
  from {
    filter: drop-shadow(0 0 1px red);
  }
  to {
    filter: drop-shadow(0 0 3px red) drop-shadow(0 0 6px red);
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
