import { useQuiz } from '@/composables/useQuiz.ts';
import { useTranslations } from '@/composables/useTranslations.ts';
import { gens } from '@/data/gens.ts';
import { pokemonTypes } from '@/data/pokemonTypes.ts';
import { auth } from '@/firebase.ts';
import { gameModeSchema, generationSchema, modeSchema, typeSchema } from '@/schemas/enums.schema.ts';
import { useAttackDexState } from '@/stores/useAttackDexState.ts';
import { useCurrentBox } from '@/stores/useCurrentBox.ts';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { useProfile } from '@/stores/useProfile.ts';
import { useState } from '@/stores/useState.ts';
import { useTimer } from '@/stores/useTimer.ts';
import { useTypingSurvival } from '@/stores/useTypingSurvival.ts';
import type { DailyChallenge, DailyChallengeStatus } from '@/types.ts';
import { createSeededRandom, getDateKey, getPastDateKey, pick, pickSome } from '@/utils/utils.ts';

const DAILY_CHALLENGE_VERSION = 1;
// Attack Dex is not part of the Daily Challenge
const GAME_MODES = gameModeSchema.exclude(['movetype']).options;
const TIME_ATTACK_MINUTES = [45, 60, 90];
const TIME_ATTACK_CHANCE = 0.3;
const SHUFFLE_CHANCE = 0.3;
const HISTORY_DAYS = 14;

/** Daily Challenge: one locked quiz setup per local date, identical for every player. */
export const useDailyChallenge = () => {
  const { getGenTranslation, getTypeTranslation } = useTranslations();
  const { setFullQuiz, setGenQuiz, setTypesQuiz, setTypeOrSpecial } = useQuiz();
  const { setChallengeMode, setFlowState } = useGameFlow();
  const { isDailyChallengeCompleted, profileState, startDailyChallengeRecord } = useProfile();
  const { resetState, setMode, setBoxShuffle, setTypeShuffle } = useState();
  const { setIsLimited, setMinutes } = useTimer();
  const { clearCurrentBox } = useCurrentBox();
  const { attackDexState, exitAttackDex } = useAttackDexState();
  const { typingState, exitTypingMode } = useTypingSurvival();

  const getDailyChallenge = (date: string): DailyChallenge => {
    const random = createSeededRandom(`${date}:${DAILY_CHALLENGE_VERSION}`);

    const gameMode = pick(GAME_MODES, random);
    // Same constraints as the settings: only full and gen quizzes allow chaos/order, shuffles need normal mode
    const mode = gameMode === 'full' || gameMode === 'gen' ? pick(modeSchema.options, random) : 'normal';
    let gens = gameMode === 'gen' ? pickSome(generationSchema.options, random) : [];
    let types = gameMode === 'types' ? pickSome(typeSchema.options, random) : [];
    let withBoxShuffle = mode === 'normal' && random() < SHUFFLE_CHANCE;
    let withTypeShuffle = mode === 'normal' && gameMode !== 'types' && random() < SHUFFLE_CHANCE;

    return {
      date,
      gameMode,
      gens,
      mode,
      timer: {
        isLimited: random() < TIME_ATTACK_CHANCE,
        minutes: pick(TIME_ATTACK_MINUTES, random),
      },
      types,
      version: DAILY_CHALLENGE_VERSION,
      withBoxShuffle,
      withTypeShuffle,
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

  // Failed and Missed are derived from the record, never stored
  const getStatus = (date: string): DailyChallengeStatus => {
    if (isDailyChallengeCompleted(date)) return 'completed';

    if (date === getDateKey()) return 'open';

    return profileState.dailyChallenges[date] ? 'failed' : 'missed';
  };

  // Last Challenge Days, today first
  const getHistory = () =>
    Array.from({ length: HISTORY_DAYS }, (_, daysAgo) => {
      const date = getPastDateKey(daysAgo);
      const record = profileState.dailyChallenges[date];

      return {
        challenge: record?.challenge ?? getDailyChallenge(date),
        date,
        record,
        status: getStatus(date),
      };
    });

  const getStreak = () => {
    const firstDay = isDailyChallengeCompleted(getDateKey()) ? 0 : 1;

    let streak = 0;
    while (isDailyChallengeCompleted(getPastDateKey(firstDay + streak))) {
      streak++;
    }

    return streak;
  };

  const startDailyChallenge = (challenge: DailyChallenge) => {
    if (attackDexState.isAttackDex) {
      exitAttackDex();
    }

    if (typingState.isTypingMode) {
      exitTypingMode();
    }

    resetState();
    setChallengeMode('challenge');

    // Only logged-in players have their attempt recorded
    if (auth.currentUser) {
      setFlowState({ dailyChallengeDate: challenge.date });
      startDailyChallengeRecord(challenge);
    }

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
    getHistory,
    getStatus,
    getStreak,
    startDailyChallenge,
  };
};
