<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import RoundedButton from '@/components/common/RoundedButton.vue';
import { useBoxes } from '@/composables/useBoxes.ts';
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

const playAgain = () => {
  resetQuiz();
  updateShuffles();
  startGame();
};
</script>

<template v-if="typingState.isTypingMode">
  <h2 class="gameover">{{ t('score') }}: {{ bonusState.score }}</h2>

  <h2 class="gameover">{{ t('timer') }}: {{ formatElapsedTime(timerState.elapsed ?? 0) }}</h2>

  <h2 class="gameover">{{ t('eliminations') }}: {{ typingState.eliminations }}</h2>

  <RoundedButton
    class="play-again"
    @click="playAgain"
  >
    {{ t('playAgain') }}
  </RoundedButton>
</template>

<style scoped>
.gameover {
  position: relative;
  font-weight: bold;
  margin: 0;
  line-height: 2;
  align-self: center;
  color: var(--text);
}
</style>
