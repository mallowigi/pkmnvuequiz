import { useI18n } from 'vue-i18n';

import { useGlobalStats } from '@/stores/useGlobalStats.ts';
import { FULL_SELECTION } from '@/stores/useTypingRecords.ts';
import { createAchievement } from '@/utils/utils.ts';

export const useSurvivor = () => {
  const { t } = useI18n({
    messages: {
      cn: {
        description: '在一局完整打字生存中坚持 {n} 秒。',
        title: '幸存者',
      },
      de: {
        description: 'Überlebe {n} Sekunden in einer kompletten Tipp-Überleben-Runde.',
        title: 'Überlebender',
      },
      en: {
        description: 'Survive {n} seconds in one Full Typing Survival run.',
        title: 'Survivor',
      },
      es: {
        description: 'Sobrevive {n} segundos en una partida completa de Supervivencia de Escritura.',
        title: 'Superviviente',
      },
      fr: {
        description: 'Survivez {n} secondes dans une partie complète de Survie de frappe.',
        title: 'Survivant',
      },
      it: {
        description: 'Sopravvivi {n} secondi in una partita completa di Sopravvivenza di scrittura.',
        title: 'Sopravvissuto',
      },
      jp: {
        description: 'フルのタイピングサバイバルで{n}秒生き残る。',
        title: 'サバイバー',
      },
      ko: {
        description: '풀 타이핑 서바이벌에서 {n}초 동안 생존하세요.',
        title: '생존자',
      },
      pt: {
        description: 'Sobreviva {n} segundos em uma partida completa de Sobrevivência de Digitação.',
        title: 'Sobrevivente',
      },
      ru: {
        description: 'Продержитесь {n} секунд в полном забеге «Выживания на скорость печати».',
        title: 'Выживший',
      },
      zh: {
        description: '在一局完整打字生存中堅持 {n} 秒。',
        title: '倖存者',
      },
    },
    useScope: 'isolated',
  });

  return createAchievement({
    category: 'typing',
    getValue: () => {
      const { statsState } = useGlobalStats();
      return statsState.typing.bests[FULL_SELECTION]?.time ?? 0;
    },
    id: 'survivor',
    get lastDescription() {
      return t('description', { n: 300 });
    },
    get lastTitle() {
      return t('title');
    },
    priority: 5,
    thresholds: [
      {
        get description() {
          return t('description', { n: 60 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'bronze',
        val: 60,
      },
      {
        get description() {
          return t('description', { n: 120 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'silver',
        val: 120,
      },
      {
        get description() {
          return t('description', { n: 180 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'gold',
        val: 180,
      },
      {
        get description() {
          return t('description', { n: 300 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'platinum',
        val: 300,
      },
    ],
  });
};
