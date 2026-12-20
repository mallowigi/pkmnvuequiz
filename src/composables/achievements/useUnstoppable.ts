import { useI18n } from 'vue-i18n';

import { useGlobalStats } from '@/stores/useGlobalStats.ts';
import { createAchievement } from '@/utils/utils.ts';

export const useUnstoppable = () => {
  const { t } = useI18n({
    messages: {
      cn: {
        description: '在完整打字生存的 6 级中坚持 {n} 秒。',
        title: '势不可挡',
      },
      de: {
        description: 'Überlebe {n} Sekunden auf Level 6 einer kompletten Tipp-Überleben-Runde.',
        title: 'Unaufhaltsam',
      },
      en: {
        description: 'Survive {n} seconds at Level 6 of a Full Typing Survival run.',
        title: 'Unstoppable',
      },
      es: {
        description: 'Sobrevive {n} segundos en el nivel 6 de una partida completa.',
        title: 'Imparable',
      },
      fr: {
        description: 'Survivez {n} secondes au niveau 6 d’une partie complète.',
        title: 'Inarrêtable',
      },
      it: {
        description: 'Sopravvivi {n} secondi al livello 6 di una partita completa.',
        title: 'Inarrestabile',
      },
      jp: {
        description: 'フルのタイピングサバイバルのレベル6で{n}秒生き残る。',
        title: '止まらない者',
      },
      ko: {
        description: '풀 타이핑 서바이벌의 레벨 6에서 {n}초 동안 생존하세요.',
        title: '멈출 수 없는',
      },
      pt: {
        description: 'Sobreviva {n} segundos no nível 6 de uma partida completa.',
        title: 'Imparável',
      },
      ru: {
        description: 'Продержитесь {n} секунд на 6 уровне полного забега.',
        title: 'Неудержимый',
      },
      zh: {
        description: '在完整打字生存的 6 級中堅持 {n} 秒。',
        title: '勢不可擋',
      },
    },
    useScope: 'isolated',
  });

  return createAchievement({
    category: 'typing',
    getValue: () => {
      const { statsState } = useGlobalStats();
      return statsState.typing.fullLevel6Time;
    },
    id: 'unstoppable',
    get lastDescription() {
      return t('description', { n: 120 });
    },
    get lastTitle() {
      return t('title');
    },
    priority: 5,
    thresholds: [
      {
        get description() {
          return t('description', { n: 15 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'bronze',
        val: 15,
      },
      {
        get description() {
          return t('description', { n: 30 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'silver',
        val: 30,
      },
      {
        get description() {
          return t('description', { n: 60 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'gold',
        val: 60,
      },
      {
        get description() {
          return t('description', { n: 120 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'platinum',
        val: 120,
      },
    ],
  });
};
