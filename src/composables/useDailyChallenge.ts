import { useQuiz } from '@/composables/useQuiz.ts';
import { useTranslations } from '@/composables/useTranslations.ts';
import { gens } from '@/data/gens.ts';
import { pokemonTypes } from '@/data/pokemonTypes.ts';
import { gameModeSchema, generationSchema, modeSchema, typeSchema } from '@/schemas/enums.schema.ts';
import { useAttackDexState } from '@/stores/useAttackDexState.ts';
import { useCurrentBox } from '@/stores/useCurrentBox.ts';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { useState } from '@/stores/useState.ts';
import { useTimer } from '@/stores/useTimer.ts';
import { useTypingSurvival } from '@/stores/useTypingSurvival.ts';
import type { DailyChallenge } from '@/types.ts';
import { createSeededRandom } from '@/utils/utils.ts';

const DAILY_CHALLENGE_VERSION = 1;
// Attack Dex is not part of the Daily Challenge
const GAME_MODES = gameModeSchema.exclude(['movetype']).options;
const TIME_ATTACK_MINUTES = [45, 60, 90];
const TIME_ATTACK_CHANCE = 0.3;
const SHUFFLE_CHANCE = 0.3;

/** Daily Challenge: one locked quiz setup per local date, identical for every player. */
export const useDailyChallenge = () => {
  const { getGenTranslation, getTypeTranslation } = useTranslations();
  const { setFullQuiz, setGenQuiz, setTypesQuiz, setTypeOrSpecial } = useQuiz();
  const { setChallengeMode } = useGameFlow();
  const { resetState, setMode, setBoxShuffle, setTypeShuffle } = useState();
  const { setIsLimited, setMinutes } = useTimer();
  const { clearCurrentBox } = useCurrentBox();
  const { attackDexState, exitAttackDex } = useAttackDexState();
  const { typingState, exitTypingMode } = useTypingSurvival();

  const getTodayKey = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  };

  const getDailyChallenge = (date: string): DailyChallenge => {
    const random = createSeededRandom(`${date}:${DAILY_CHALLENGE_VERSION}`);

    const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)];

    // Between one and all items, kept in their original order
    const pickSome = <T>(items: readonly T[]): T[] => {
      const count = Math.floor(random() * items.length) + 1;
      const picked = items
        .map((item) => ({ item, key: random() }))
        .sort((a, b) => a.key - b.key)
        .slice(0, count)
        .map(({ item }) => item);
      return items.filter((item) => picked.includes(item));
    };

    const gameMode = pick(GAME_MODES);
    // Same constraints as the settings: only full and gen quizzes allow chaos/order, shuffles need normal mode
    const mode = gameMode === 'full' || gameMode === 'gen' ? pick(modeSchema.options) : 'normal';

    return {
      date,
      gameMode,
      gens: gameMode === 'gen' ? pickSome(generationSchema.options) : [],
      mode,
      timer: {
        isLimited: random() < TIME_ATTACK_CHANCE,
        minutes: pick(TIME_ATTACK_MINUTES),
      },
      types: gameMode === 'types' ? pickSome(typeSchema.options) : [],
      version: DAILY_CHALLENGE_VERSION,
      withBoxShuffle: mode === 'normal' && random() < SHUFFLE_CHANCE,
      withTypeShuffle: mode === 'normal' && gameMode !== 'types' && random() < SHUFFLE_CHANCE,
    };
  };

  // Gens or types of the challenge, with the colors used by the leaderboard filters
  const getChips = (challenge: DailyChallenge) => [
    ...challenge.gens.map((gen) => ({
      color: gens[gen].color,
      id: gen,
      label: getGenTranslation(gen),
      text: undefined,
    })),

    ...challenge.types.map((type) => ({
      color: pokemonTypes[type].buttonColor,
      id: type,
      label: getTypeTranslation(type),
      text: pokemonTypes[type].fgColor,
    })),
  ];

  const startDailyChallenge = (challenge: DailyChallenge) => {
    if (attackDexState.isAttackDex) exitAttackDex();

    if (typingState.isTypingMode) exitTypingMode();

    // setFullQuiz ignores a restart of the quiz already in progress
    resetState();
    setChallengeMode('challenge');
    setMode(challenge.mode);
    setBoxShuffle(challenge.withBoxShuffle);
    setTypeShuffle(challenge.withTypeShuffle);
    clearCurrentBox();
    setIsLimited(challenge.timer.isLimited);
    setMinutes(challenge.timer.minutes);

    switch (challenge.gameMode) {
      case 'full':
        setFullQuiz();
        break;
      case 'gen':
        setGenQuiz(challenge.gens);
        break;
      case 'types':
        setTypesQuiz(challenge.types);
        break;
      case 'special':
      case 'mega':
        setTypeOrSpecial(challenge.gameMode);
        break;
    }
  };

  return {
    getChips,
    getDailyChallenge,
    getTodayKey,
    startDailyChallenge,
  };
};
