<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import Chip from '@/components/common/Chip.vue';
import DataTable from '@/components/common/DataTable.vue';
import RoundedButton from '@/components/common/RoundedButton.vue';
import { useDailyChallenge } from '@/composables/useDailyChallenge.ts';
import { useTranslations } from '@/composables/useTranslations.ts';
import { useDialogs } from '@/stores/useDialogs.ts';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { useProfile } from '@/stores/useProfile.ts';
import { formatElapsedTime, getDateKey } from '@/utils/utils.ts';

const { t } = useI18n();
const { setGameSelectionState } = useGameFlow();
const { getGameModeTranslation, getModeTranslation } = useTranslations();
const { getChips, getDailyChallenge, startDailyChallenge } = useDailyChallenge();
const { isDailyChallengeCompleted, profileState } = useProfile();
const { setDialog } = useDialogs();

const challenge = getDailyChallenge(getDateKey());
const chips = getChips(challenge);
const formattedDate = new Date().toLocaleDateString();

// Only logged-in players have a record; a Completed Challenge Day cannot be replayed
const record = computed(() => {
  return profileState.dailyChallenges[challenge.date];
});

const isCompleted = computed(() => {
  return isDailyChallengeCompleted(challenge.date);
});

const viewChallenges = () => {
  setDialog('challenges');
};

const goBack = () => {
  setGameSelectionState('challenge');
};

const start = () => {
  if (isCompleted.value) return;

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

    <template v-if="isCompleted">
      <p class="result">{{ t('dailyChallengeCompleted', { time: formatElapsedTime(record?.elapsed ?? 0) }) }}</p>

      <p class="date">{{ t('dailyChallengeComeBackTomorrow') }}</p>
    </template>

    <div class="actions">
      <RoundedButton @click="goBack">
        {{ t('back') }}
      </RoundedButton>

      <RoundedButton
        v-if="!isCompleted"
        primary
        @click="start"
      >
        {{ t('startQuiz') }}
      </RoundedButton>

      <RoundedButton
        v-else
        primary
        @click="viewChallenges"
      >
        {{ t('viewChallenges') }}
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

.result {
  margin: 0;
  font-size: 1.2em;
  font-weight: bold;
  color: var(--primary);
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
