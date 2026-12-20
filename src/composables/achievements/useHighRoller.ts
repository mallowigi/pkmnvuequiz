import { useI18n } from 'vue-i18n';

import { useGlobalStats } from '@/stores/useGlobalStats.ts';
import { FULL_SELECTION } from '@/stores/useTypingRecords.ts';
import { createAchievement } from '@/utils/utils.ts';

export const useHighRoller = () => {
  const { t } = useI18n({
    messages: {
      cn: {
        description: '在一局完整打字生存中获得 {n} 分。',
        title: '高额玩家',
      },
      de: {
        description: 'Erreiche {n} Punkte in einer kompletten Tipp-Überleben-Runde.',
        title: 'Highroller',
      },
      en: {
        description: 'Score {n} points in one Full Typing Survival run.',
        title: 'High Roller',
      },
      es: {
        description: 'Consigue {n} puntos en una partida completa de Supervivencia de Escritura.',
        title: 'Gran apostador',
      },
      fr: {
        description: 'Marquez {n} points dans une partie complète de Survie de frappe.',
        title: 'Grand flambeur',
      },
      it: {
        description: 'Ottieni {n} punti in una partita completa di Sopravvivenza di scrittura.',
        title: 'Grande scommettitore',
      },
      jp: {
        description: 'フルのタイピングサバイバル1回で{n}ポイントを獲得。',
        title: 'ハイローラー',
      },
      ko: {
        description: '풀 타이핑 서바이벌 한 판에서 {n}점을 획득하세요.',
        title: '하이롤러',
      },
      pt: {
        description: 'Faça {n} pontos em uma partida completa de Sobrevivência de Digitação.',
        title: 'Grande apostador',
      },
      ru: {
        description: 'Наберите {n} очков за один полный забег «Выживания на скорость печати».',
        title: 'Крупный игрок',
      },
      zh: {
        description: '在一局完整打字生存中獲得 {n} 分。',
        title: '高額玩家',
      },
    },
    useScope: 'isolated',
  });

  return createAchievement({
    category: 'typing',
    getValue: () => {
      const { statsState } = useGlobalStats();
      return statsState.typing.bests[FULL_SELECTION]?.score ?? 0;
    },
    id: 'highRoller',
    get lastDescription() {
      return t('description', { n: 1000 });
    },
    get lastTitle() {
      return t('title');
    },
    priority: 5,
    thresholds: [
      {
        get description() {
          return t('description', { n: 100 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'bronze',
        val: 100,
      },
      {
        get description() {
          return t('description', { n: 250 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'silver',
        val: 250,
      },
      {
        get description() {
          return t('description', { n: 500 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'gold',
        val: 500,
      },
      {
        get description() {
          return t('description', { n: 1000 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'platinum',
        val: 1000,
      },
    ],
  });
};
