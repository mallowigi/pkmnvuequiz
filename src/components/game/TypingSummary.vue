<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import RoundedButton from '@/components/common/RoundedButton.vue';
import ProfileStatGrid from '@/components/dialogs/userProfile/ProfileStatGrid.vue';
import { useQuiz } from '@/composables/useQuiz.ts';
import { useShuffles } from '@/composables/useShuffles.ts';
import { useBonus } from '@/stores/useBonus.ts';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { useTimer } from '@/stores/useTimer.ts';
import { useTypingSurvival } from '@/stores/useTypingSurvival.ts';
import { formatElapsedTime } from '@/utils/utils.ts';

const { bonusState } = useBonus();
const { timerState } = useTimer();
const { resetQuiz } = useQuiz();
const { updateShuffles } = useShuffles();
const { startGame } = useGameFlow();
const { typingState } = useTypingSurvival();
const { t } = useI18n();

const stats = computed(() => [
  { label: t('score'), value: bonusState.score },
  { label: t('timer'), value: formatElapsedTime(timerState.elapsed ?? 0) },
  { label: t('eliminations'), value: typingState.eliminations },
  { label: t('level'), value: typingState.level },
]);

const playAgain = () => {
  resetQuiz();
  updateShuffles();
  startGame();
};
</script>

<template>
  <ProfileStatGrid
    class="summary"
    :stats="stats"
  />

  <h3
    v-if="typingState.newRecords.length"
    class="new-record"
  >
    {{ t('newRecord') }}
    <span v-if="typingState.newRecords.includes('score')">{{ t('bestScore') }}</span>

    <span v-if="typingState.newRecords.includes('time')">{{ t('bestTime') }}</span>

    <span v-if="typingState.newRecords.includes('eliminations')">{{ t('bestEliminations') }}</span>
  </h3>

  <RoundedButton
    class="play-again"
    @click="playAgain"
  >
    {{ t('playAgain') }}
  </RoundedButton>
</template>

<style scoped>
.summary {
  max-width: 520px;
  align-self: center;
  margin: 8px 0;
}

.new-record {
  align-self: center;
  margin: 4px 0;
  color: var(--type-btn-color, var(--primary));

  span + span::before {
    content: '· ';
  }
}
</style>
