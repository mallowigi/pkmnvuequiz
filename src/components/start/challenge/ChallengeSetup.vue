<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import Chip from '@/components/common/Chip.vue';
import DataTable from '@/components/common/DataTable.vue';
import RoundedButton from '@/components/common/RoundedButton.vue';
import { useDailyChallenge } from '@/composables/useDailyChallenge.ts';
import { useTranslations } from '@/composables/useTranslations.ts';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { getDateKey } from '@/utils/utils.ts';

const { t } = useI18n();
const { setGameSelectionState } = useGameFlow();
const { getGameModeTranslation, getModeTranslation } = useTranslations();
const { getChips, getDailyChallenge, startDailyChallenge } = useDailyChallenge();

const challenge = getDailyChallenge(getDateKey());
const chips = getChips(challenge);
const formattedDate = new Date().toLocaleDateString();

const goBack = () => {
  setGameSelectionState('challenge');
};

const start = () => {
  startDailyChallenge(challenge);
};
</script>

<template>
  <div class="root">
    <h2>{{ t('dailyChallenge') }}</h2>

    <p class="date">{{ formattedDate }}</p>

    <div class="explanation">
      <p class="rules-text">{{ t('dailyChallengeRules') }}</p>
    </div>

    <DataTable>
      <template #head>
        <th>{{ t('leaderboards.gameMode') }}</th>

        <th>{{ t('leaderboards.genType') }}</th>

        <th>{{ t('leaderboards.orderMode') }}</th>

        <th>{{ t('boxShuffle') }}</th>

        <th>{{ t('typeShuffle') }}</th>

        <th>{{ t('timer') }}</th>
      </template>

      <tr>
        <td>{{ getGameModeTranslation(challenge.gameMode) }}</td>

        <td>
          <div
            v-if="chips.length > 0"
            class="chips"
          >
            <Chip
              v-for="chip in chips"
              :key="chip.id"
              :color="chip.color"
              :text-color="chip.text"
            >
              {{ chip.label }}
            </Chip>
          </div>

          <template v-else>—</template>
        </td>

        <td>{{ getModeTranslation(challenge.mode) }}</td>

        <td>{{ challenge.withBoxShuffle ? t('on') : t('off') }}</td>

        <td>{{ challenge.withTypeShuffle ? t('on') : t('off') }}</td>

        <td>{{ challenge.timer.isLimited ? `${challenge.timer.minutes} ${t('min')}` : '∞' }}</td>
      </tr>
    </DataTable>

    <div class="actions">
      <RoundedButton @click="goBack">
        {{ t('back') }}
      </RoundedButton>

      <RoundedButton
        primary
        @click="start"
      >
        {{ t('startQuiz') }}
      </RoundedButton>
    </div>
  </div>
</template>

<style scoped>
.root {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-top: 16px;
  width: 100%;
}

.date {
  margin: 0;
  color: var(--secondary);
}

.explanation {
  text-align: center;
  padding: 16px;
  border-radius: 8px;
  max-width: 500px;
  line-height: 1.4;

  .rules-text {
    margin-bottom: 0;
    line-height: 1.8;
  }
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-width: 320px;
}

.actions {
  display: flex;
  gap: 16px;
  margin-top: 8px;
}
</style>
