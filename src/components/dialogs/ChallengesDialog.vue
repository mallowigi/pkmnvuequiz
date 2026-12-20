<script setup lang="ts">
/**
 * Daily Challenge history of the logged-in player: the last 14 Challenge Days with their status and the current Streak.
 * Today's challenge can be played from here until it is Completed.
 */
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import Chip from '@/components/common/Chip.vue';
import DataTable from '@/components/common/DataTable.vue';
import Overlay from '@/components/common/Overlay.vue';
import RoundedButton from '@/components/common/RoundedButton.vue';
import { useDailyChallenge } from '@/composables/useDailyChallenge.ts';
import { useTranslations } from '@/composables/useTranslations.ts';
import { useDialogs } from '@/stores/useDialogs.ts';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { formatElapsedTime } from '@/utils/utils.ts';

const { t } = useI18n();
const { closeDialog } = useDialogs();
const { setGameSelectionState } = useGameFlow();
const { getGameModeTranslation } = useTranslations();
const { getChips, getHistory, getStreak } = useDailyChallenge();

const days = computed(() => {
  let history = getHistory();

  return history.map((day) => ({
    ...day,
    chips: getChips(day.challenge),
    formattedDate: new Date(`${day.date}T00:00:00`).toLocaleDateString(),
  }));
});

const streak = computed(() => getStreak());

const play = () => {
  closeDialog();
  setGameSelectionState('challengeSetup');
};

const cancel = () => {
  closeDialog();
};
</script>

<template>
  <Overlay
    class="overlay"
    @close="cancel"
  >
    <div class="prompt challenges-dialog">
      <h2>{{ t('challenges') }}</h2>

      <p class="streak">{{ t('dailyChallengeStreak', { count: streak }) }}</p>

      <DataTable>
        <template #head>
          <th>{{ t('date') }}</th>

          <th>{{ t('leaderboards.gameMode') }}</th>

          <th>{{ t('leaderboards.genType') }}</th>

          <th>{{ t('status') }}</th>
        </template>

        <tr
          v-for="day in days"
          :key="day.date"
        >
          <td>{{ day.formattedDate }}</td>

          <td>{{ getGameModeTranslation(day.challenge.gameMode) }}</td>

          <td>
            <div
              v-if="day.chips.length > 0"
              class="chips"
            >
              <Chip
                v-for="chip in day.chips"
                :key="chip.id"
                :color="chip.color"
                :text-color="chip.text"
              >
                {{ chip.label }}
              </Chip>
            </div>

            <template v-else>—</template>
          </td>

          <td :class="day.status">
            <RoundedButton
              v-if="day.status === 'open'"
              primary
              @click.stop="play"
            >
              {{ t('startQuiz') }}
            </RoundedButton>

            <template v-else-if="day.status === 'completed'">
              {{ t('dailyChallengeCompleted', { time: formatElapsedTime(day.record?.elapsed ?? 0) }) }}
            </template>

            <template v-else-if="day.status === 'failed'">{{ t('dailyChallengeFailed') }}</template>

            <template v-else>{{ t('dailyChallengeMissed') }}</template>
          </td>
        </tr>
      </DataTable>

      <div class="row">
        <RoundedButton
          @click.stop="cancel"
          primary
        >
          {{ t('close') }}
        </RoundedButton>
      </div>
    </div>
  </Overlay>
</template>

<style scoped>
.challenges-dialog {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  max-width: 900px;
  width: 90%;

  .mobile & {
    gap: 12px;
  }
}

.streak {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-width: 320px;
}

.completed {
  color: var(--primary);
  font-weight: bold;
}

.failed,
.missed {
  color: var(--secondary);
}

.row {
  justify-content: center;
  gap: 8px;
}
</style>
