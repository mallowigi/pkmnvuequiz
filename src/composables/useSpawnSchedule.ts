import { useIntervalFn } from '@vueuse/core';
import { computed, ref } from 'vue';

import { useTypingSurvival } from '@/stores/useTypingSurvival.ts';

const MAX_VISIBLE = 12;
const MIN_INTERVAL_MS = 1500;

let startedAt = 0;
const delayMs = ref(0);

// Spawn interval, starting at 4s and decreasing by 0.5s per level, down to a minimum of 1.5s
const intervalMs = computed(() => {
  const { typingState } = useTypingSurvival();

  return Math.max(MIN_INTERVAL_MS, 4000 - (typingState.level - 1) * 500);
});

const trySpawn = () => {
  const { typingState, spawn } = useTypingSurvival();

  startedAt = performance.now();
  delayMs.value = intervalMs.value;

  if (typingState.visiblePokemon.size < MAX_VISIBLE) {
    void spawn();
  }
};

const timer = useIntervalFn(trySpawn, delayMs, { immediate: false });

export const useSpawnSchedule = () => {
  const { typingState, resetRun } = useTypingSurvival();

  const pauseSpawn = () => {
    if (!timer.isActive.value) return;
    if (!typingState.isTypingMode) return;
    timer.pause();

    // Adjust the delay to account for the time already elapsed since the last spawn
    delayMs.value = Math.max(1, delayMs.value - (performance.now() - startedAt));
  };

  const resumeSpawn = () => {
    if (timer.isActive.value) return;
    if (!typingState.isTypingMode) return;

    // respawn if needed
    startedAt = performance.now();
    if (!delayMs.value) {
      trySpawn();
    }

    timer.resume();
  };

  const startSpawn = () => {
    if (!typingState.isTypingMode) return;

    // Restart from scratch, also when a run is already in progress (reset)
    stopSpawn();
    resetRun();
    trySpawn();
    timer.resume();
  };

  const stopSpawn = () => {
    timer.pause();
    delayMs.value = 0;
  };

  return {
    pauseSpawn,
    resumeSpawn,
    startSpawn,
    stopSpawn,
  };
};
