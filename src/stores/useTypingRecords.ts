import { acceptHMRUpdate, defineStore } from 'pinia';

import { useCurrentBox } from '@/stores/useCurrentBox.ts';
import { useCurrentGen } from '@/stores/useCurrentGen.ts';
import { useCurrentType } from '@/stores/useCurrentType.ts';
import { useGlobalStats, type TypingRun } from '@/stores/useGlobalStats.ts';
import { useState } from '@/stores/useState.ts';

export const FULL_SELECTION = 'full';

export type RunRecord = keyof TypingRun;

type RunSummary = TypingRun & {
  // Eliminations before the first life was lost, and active seconds spent at the top level
  level6Time: number;
  untouchable: number;
};

/** Personal bests and cumulative statistics of the Typing Survival mode, stored in the global stats. */
export const useTypingRecords = defineStore('typingRecords', () => {
  const { statsState, saveStats } = useGlobalStats();

  const save = () => {
    return void saveStats({ typing: statsState.typing });
  };

  // Selection order does not matter: Gen I+II and Gen II+I share a record
  const getSelectionKey = () => {
    const { state } = useState();
    const { currentGenState } = useCurrentGen();
    const { currentTypeState } = useCurrentType();
    const { currentBoxState } = useCurrentBox();

    switch (state.gameMode) {
      case 'gen':
        return `gen:${[...currentGenState.gens].sort().join(',')}`;
      case 'types':
      case 'movetype':
        return `${state.gameMode}:${[...currentTypeState.currentTypes].sort().join(',')}`;
      case 'special':
        return `special:${currentBoxState.currentSpecialBox}`;
      case 'mega':
        return `mega:${currentBoxState.currentMegaBox}`;
      default:
        return FULL_SELECTION;
    }
  };

  const getBest = (selection: string): TypingRun | undefined => {
    return statsState.typing.bests[selection];
  };

  const addRun = () => {
    statsState.typing.runs++;
    save();
  };

  const addElimination = () => {
    statsState.typing.eliminations++;
    save();
  };

  // Seconds are saved with the next elimination or run end
  const addPlayTime = (seconds: number) => {
    statsState.typing.playTime += seconds;
  };

  /** Stores the finished run's bests and returns which records it beat. */
  const recordRun = ({ level6Time, untouchable, ...run }: RunSummary): RunRecord[] => {
    const selection = getSelectionKey();
    const previous = getBest(selection);
    const beaten = (Object.keys(run) as RunRecord[]).filter((key) => run[key] > (previous?.[key] ?? 0));

    statsState.typing.bests[selection] = {
      eliminations: Math.max(run.eliminations, previous?.eliminations ?? 0),
      score: Math.max(run.score, previous?.score ?? 0),
      time: Math.max(run.time, previous?.time ?? 0),
    };

    if (selection === FULL_SELECTION) {
      statsState.typing.fullUntouchable = Math.max(statsState.typing.fullUntouchable, untouchable);
      statsState.typing.fullLevel6Time = Math.max(statsState.typing.fullLevel6Time, level6Time);
    }

    save();
    return beaten;
  };

  return {
    addElimination,
    addPlayTime,
    addRun,
    getBest,
    getSelectionKey,
    recordRun,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTypingRecords, import.meta.hot));
}
