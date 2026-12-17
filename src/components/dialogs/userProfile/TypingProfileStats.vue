<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import ProfileStatGrid from '@/components/dialogs/userProfile/ProfileStatGrid.vue';
import { useGlobalStats } from '@/stores/useGlobalStats.ts';
import { FULL_SELECTION } from '@/stores/useTypingRecords.ts';
import { formatElapsedTime } from '@/utils/utils.ts';

const { statsState } = useGlobalStats();
const { t } = useI18n();

const stats = computed(() => {
  const best = statsState.typing.bests[FULL_SELECTION];

  return [
    {
      label: t('bestScore'),
      value: best?.score ?? 0,
    },
    {
      label: t('bestTime'),
      value: formatElapsedTime(best?.time ?? 0),
    },
    {
      label: t('bestEliminations'),
      value: best?.eliminations ?? 0,
    },
    {
      label: t('plays'),
      value: statsState.typing.runs,
    },
    {
      label: t('eliminations'),
      value: statsState.typing.eliminations,
    },
    {
      label: t('timer'),
      value: formatElapsedTime(statsState.typing.playTime),
    },
  ];
});
</script>

<template>
  <h4 class="title">{{ t('typingSurvival') }}</h4>

  <ProfileStatGrid
    :stats="stats"
    :columns="3"
  />
</template>

<style scoped>
.title {
  margin: 12px 0 6px;
  text-align: center;
}
</style>
