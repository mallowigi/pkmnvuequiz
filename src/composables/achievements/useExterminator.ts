import { useI18n } from 'vue-i18n';

import { useGlobalStats } from '@/stores/useGlobalStats.ts';
import { createAchievement } from '@/utils/utils.ts';

export const useExterminator = () => {
  const { t } = useI18n({
    messages: {
      cn: {
        description: '在所有打字生存对局中累计输入 {n} 只宝可梦。',
        title: '终结者',
      },
      de: {
        description: 'Benenne insgesamt {n} Pokémon in allen Tipp-Überleben-Runden.',
        title: 'Vernichter',
      },
      en: {
        description: 'Name {n} Pokémon across all your Typing Survival runs.',
        title: 'Exterminator',
      },
      es: {
        description: 'Nombra {n} Pokémon sumando todas tus partidas de Supervivencia de Escritura.',
        title: 'Exterminador',
      },
      fr: {
        description: 'Nommez {n} Pokémon sur l’ensemble de vos parties de Survie de frappe.',
        title: 'Exterminateur',
      },
      it: {
        description: 'Nomina {n} Pokémon in tutte le tue partite di Sopravvivenza di scrittura.',
        title: 'Sterminatore',
      },
      jp: {
        description: 'すべてのタイピングサバイバルで合計{n}匹のポケモンを答える。',
        title: 'エクスターミネーター',
      },
      ko: {
        description: '모든 타이핑 서바이벌에서 합계 {n}마리의 포켓몬을 맞히세요.',
        title: '소탕자',
      },
      pt: {
        description: 'Nomeie {n} Pokémon somando todas as suas partidas de Sobrevivência de Digitação.',
        title: 'Exterminador',
      },
      ru: {
        description: 'Назовите {n} покемонов за все забеги «Выживания на скорость печати».',
        title: 'Истребитель',
      },
      zh: {
        description: '在所有打字生存對局中累計輸入 {n} 隻寶可夢。',
        title: '終結者',
      },
    },
    useScope: 'isolated',
  });

  return createAchievement({
    category: 'typing',
    getValue: () => {
      const { statsState } = useGlobalStats();
      return statsState.typing.eliminations;
    },
    id: 'exterminator',
    get lastDescription() {
      return t('description', { n: 10000 });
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
          return t('description', { n: 500 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'silver',
        val: 500,
      },
      {
        get description() {
          return t('description', { n: 2000 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'gold',
        val: 2000,
      },
      {
        get description() {
          return t('description', { n: 10000 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'platinum',
        val: 10000,
      },
    ],
  });
};
