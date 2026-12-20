import { useI18n } from 'vue-i18n';

import { useGlobalStats } from '@/stores/useGlobalStats.ts';
import { FULL_SELECTION } from '@/stores/useTypingRecords.ts';
import { createAchievement } from '@/utils/utils.ts';

export const useSpeedTypist = () => {
  const { t } = useI18n({
    messages: {
      cn: {
        description: '在一局完整打字生存中输入 {n} 只宝可梦。',
        title: '极速打字员',
      },
      de: {
        description: 'Benenne {n} Pokémon in einer kompletten Tipp-Überleben-Runde.',
        title: 'Schnelltipper',
      },
      en: {
        description: 'Name {n} Pokémon in one Full Typing Survival run.',
        title: 'Speed Typist',
      },
      es: {
        description: 'Nombra {n} Pokémon en una partida completa de Supervivencia de Escritura.',
        title: 'Mecanógrafo veloz',
      },
      fr: {
        description: 'Nommez {n} Pokémon dans une partie complète de Survie de frappe.',
        title: 'Dactylo express',
      },
      it: {
        description: 'Nomina {n} Pokémon in una partita completa di Sopravvivenza di scrittura.',
        title: 'Dattilografo veloce',
      },
      jp: {
        description: 'フルのタイピングサバイバル1回で{n}匹のポケモンを答える。',
        title: '高速タイピスト',
      },
      ko: {
        description: '풀 타이핑 서바이벌 한 판에서 {n}마리의 포켓몬을 맞히세요.',
        title: '속타왕',
      },
      pt: {
        description: 'Nomeie {n} Pokémon em uma partida completa de Sobrevivência de Digitação.',
        title: 'Datilógrafo veloz',
      },
      ru: {
        description: 'Назовите {n} покемонов за один полный забег «Выживания на скорость печати».',
        title: 'Скоростной печатник',
      },
      zh: {
        description: '在一局完整打字生存中輸入 {n} 隻寶可夢。',
        title: '極速打字員',
      },
    },
    useScope: 'isolated',
  });

  return createAchievement({
    category: 'typing',
    getValue: () => {
      const { statsState } = useGlobalStats();
      return statsState.typing.bests[FULL_SELECTION]?.eliminations ?? 0;
    },
    id: 'speedTypist',
    get lastDescription() {
      return t('description', { n: 200 });
    },
    get lastTitle() {
      return t('title');
    },
    priority: 5,
    thresholds: [
      {
        get description() {
          return t('description', { n: 20 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'bronze',
        val: 20,
      },
      {
        get description() {
          return t('description', { n: 50 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'silver',
        val: 50,
      },
      {
        get description() {
          return t('description', { n: 100 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'gold',
        val: 100,
      },
      {
        get description() {
          return t('description', { n: 200 });
        },
        get nextTitle() {
          return t('title');
        },
        rank: 'platinum',
        val: 200,
      },
    ],
  });
};
