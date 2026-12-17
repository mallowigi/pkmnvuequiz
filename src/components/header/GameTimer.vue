<script setup lang="ts">
import { useDocumentVisibility, useWindowFocus, useInterval } from '@vueuse/core';
import { storeToRefs } from 'pinia';
import { computed, watch } from 'vue';

import { useGameFlow } from '@/stores/useGameFlow.ts';
import { useTimer } from '@/stores/useTimer.ts';
import { useTypingSurvival } from '@/stores/useTypingSurvival.ts';
import { useI18n } from 'vue-i18n';
import { useSettings } from '@/stores/useSettings.ts';
import CountdownOverlay from '@/components/game/CountdownOverlay.vue';
import { formatElapsedTime } from '@/utils/utils.ts';

const { settingsState } = useSettings();
const { timerState, incElapsed } = useTimer();
const { typingState, tickRun } = useTypingSurvival();
const gameFlowStore = useGameFlow();
const { isInGame } = storeToRefs(gameFlowStore);
const { pauseGame, giveUp } = gameFlowStore;
const { t } = useI18n();

const { pause, resume } = useInterval(1000, {
  callback: () => {
    if (!timerState.startTime || !isInGame.value) return;

    incElapsed();
    if (typingState.isTypingMode) tickRun();
    if (timerState.isLimited && timerState.elapsed! >= timerState.minutes! * 60) {
      giveUp();
    }
  },
  controls: true,
});

const elapsedTime = computed(() => {
  if (!timerState.startTime) return '- - : - - : - -';

  return formatElapsedTime(timerState.elapsed ?? 0);
});

const visibility = useDocumentVisibility();
const windowFocus = useWindowFocus();

// Stops the interval when the tab is not active
watch(visibility, (current) => {
  if (!settingsState.autoPause || !isInGame.value) {
    return;
  }

  if (current === 'visible') {
    resume();
  } else {
    pause();
  }
});

watch(windowFocus, (isFocused) => {
  if (!settingsState.autoPause || !isInGame.value) {
    return;
  }

  if (isFocused) {
    resume();
  } else {
    pause();
    pauseGame();
  }
});
</script>

<template>
  <div class="box rad-bl-tr">
    {{ t('timer') }}: <span class="highlight">{{ elapsedTime }}</span>
  </div>

  <CountdownOverlay />
</template>

<style scoped>
.box {
  background: var(--type-bg-color, var(--primary));
  color: var(--type-fg-color, var(--text));
  min-height: 30px;
  line-height: 30px;
  padding: 10px 18px;

  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: stretch;
  gap: 8px;
}

.highlight {
  color: var(--text-inverted);
  text-shadow: 0 0 5px var(--text);
}
</style>
