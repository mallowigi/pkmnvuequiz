import { useI18n } from 'vue-i18n';

import { useGlobalStats } from '@/stores/useGlobalStats.ts';
import { createAchievement } from '@/utils/utils.ts';

export const useUntouchable = () => {
  const { t } = useI18n({
    messages: {
      cn: {
        description: '在失去第一条生命前，于完整打字生存中输入 {n} 只宝可梦。',
        title: '毫发无伤',
      },
      de: {
        description: 'Benenne {n} Pokémon in einer kompletten Runde, bevor du ein Leben verlierst.',
        title: 'Unberührbar',
      },
      en: {
        description: 'Name {n} Pokémon in a Full run before losing your first life.',
        title: 'Untouchable',
      },
      es: {
        description: 'Nombra {n} Pokémon en una partida completa antes de perder tu primera vida.',
        title: 'Intocable',
      },
      fr: {
        description: 'Nommez {n} Pokémon dans une partie complète avant de perdre une vie.',
        title: 'Intouchable',
      },
      it: {
        description: 'Nomina {n} Pokémon in una partita completa prima di perdere una vita.',
        title: 'Intoccabile',
      },
      jp: {
        description: '最初のライフを失う前にフルで{n}匹のポケモンを答える。',
        title: 'ノーダメージ',
      },
      ko: {
        description: '첫 번째 목숨을 잃기 전에 풀 모드에서 {n}마리의 포켓몬을 맞히세요.',
        title: '무적',
      },
      pt: {
        description: 'Nomeie {n} Pokémon em uma partida completa antes de perder sua primeira vida.',
        title: 'Intocável',
      },
      ru: {
        description: 'Назовите {n} покемонов в полном забеге до потери первой жизни.',
        title: 'Неприкосновенный',
      },
      zh: {
        description: '在失去第一條生命前，於完整打字生存中輸入 {n} 隻寶可夢。',
        title: '毫髮無傷',
      },
    },
    useScope: 'isolated',
  });

  return createAchievement({
    category: 'typing',
    getValue: () => {
      const { statsState } = useGlobalStats();
      return statsState.typing.fullUntouchable;
    },
    id: 'untouchable',
    get lastDescription() {
      return t('description', { n: 100 });
    },
    get lastTitle() {
      return t('title');
    },
    priority: 5,
    thresholds: [
      {
        get description() {
          return t('description', { n: 10 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'bronze',
        val: 10,
      },
      {
        get description() {
          return t('description', { n: 25 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'silver',
        val: 25,
      },
      {
        get description() {
          return t('description', { n: 50 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'gold',
        val: 50,
      },
      {
        get description() {
          return t('description', { n: 100 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'platinum',
        val: 100,
      },
    ],
  });
};
