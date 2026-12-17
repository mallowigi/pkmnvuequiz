import { defineStore, acceptHMRUpdate } from 'pinia';
import { reactive } from 'vue';

import { useBufferedTotalStats } from '@/composables/useBufferedTotalStats.ts';
import { useGlobalStats } from '@/stores/useGlobalStats.ts';
import { useSkips } from '@/stores/useSkips.ts';
import type { Bonus } from '@/types.ts';

export const useBonus = defineStore('bonus', () => {
  const { incrementInvokedSpelling, addComboBonus, startComboTimer } = useGlobalStats();
  const bonusState = reactive<Bonus>({
    bonus: 1,
    score: 0,
    spellCheckerTriggered: false,
  });

  let timeouts: ReturnType<typeof setTimeout>[] = [];
  // Bonus decays on active time only: [elapsed ms, bonus] steps, paused with the game
  const BONUS_STEPS: [number, number][] = [
    [3000, 4],
    [7000, 3],
    [15000, 2],
    [30000, 1],
  ];
  let activeMs = 0;
  let resumedAt: number | null = null;

  const clearTimeouts = () => {
    timeouts.forEach((t) => clearTimeout(t));
    timeouts = [];
  };

  const scheduleSteps = () => {
    resumedAt = performance.now();

    BONUS_STEPS.filter(([at]) => at > activeMs).forEach(([at, bonus]) => {
      timeouts.push(
        setTimeout(() => {
          bonusState.bonus = bonus;
        }, at - activeMs),
      );
    });
  };

  const startBonusSequence = () => {
    clearTimeouts();
    startComboTimer();
    bonusState.bonus = 5;
    activeMs = 0;
    scheduleSteps();
  };

  const pauseBonus = () => {
    if (resumedAt === null) return;
    activeMs += performance.now() - resumedAt;
    resumedAt = null;
    clearTimeouts();
  };

  const resumeBonus = () => {
    // Only a running sequence (started by a scoring answer) resumes
    if (resumedAt !== null || bonusState.bonus === 1) return;
    scheduleSteps();
  };

  const addScore = (isShadowed: boolean) => {
    const { addSkipScore } = useSkips();
    const { addToTotalScore } = useBufferedTotalStats();
    if (bonusState.spellCheckerTriggered || isShadowed) {
      bonusState.spellCheckerTriggered = false;
      return;
    }

    bonusState.score += bonusState.bonus;
    bonusState.spellCheckerTriggered = false;
    addSkipScore(bonusState.bonus);
    addToTotalScore(bonusState.bonus);
    addComboBonus(bonusState.bonus);
    startBonusSequence();
  };

  const setScore = (score: number) => {
    bonusState.score = score;
  };

  const setSpellCheckerTriggered = () => {
    bonusState.spellCheckerTriggered = true;
    incrementInvokedSpelling();
  };

  const resetBonus = () => {
    clearTimeouts();
    resumedAt = null;
    activeMs = 0;
    bonusState.score = 0;
    bonusState.bonus = 1;
    bonusState.spellCheckerTriggered = false;
  };

  return {
    addScore,
    bonusState,
    pauseBonus,
    resetBonus,
    resumeBonus,
    setScore,
    setSpellCheckerTriggered,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useBonus, import.meta.hot));
}
