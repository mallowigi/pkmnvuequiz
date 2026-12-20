import { acceptHMRUpdate, defineStore } from 'pinia';
import { reactive } from 'vue';

import type { DexEntry } from '@/composables/useCurrentDex.ts';
import { usePlaySounds } from '@/composables/usePlaySounds.ts';
import { getAnimation, loadAnimatedSprites } from '@/data/wanderingSprites.ts';
import { useBonus } from '@/stores/useBonus.ts';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { usePokemons } from '@/stores/usePokemons.ts';
import { useTimer } from '@/stores/useTimer.ts';
import { type RunRecord, useTypingRecords } from '@/stores/useTypingRecords.ts';

export const MAX_LIVES = 3;
const MAX_SPAWN_RETRIES = 40;
const FOUND_PER_LEVEL = 10;
const TOP_LEVEL = 6;

type TypingState = {
  isTypingMode: boolean;
  level: number;
  level6Seconds: number;
  lives: number;
  eliminations: number;
  // Records beaten by the last finished run
  newRecords: RunRecord[];
  // Eliminations made before the first life was lost, null until it happens
  untouchable: number | null;
  visiblePokemon: Set<DexEntry>;
};

export const useTypingSurvival = defineStore('typingSurvival', () => {
  const typingState = reactive<TypingState>({
    eliminations: 0,
    isTypingMode: false,
    level: 1,
    level6Seconds: 0,
    lives: MAX_LIVES,
    newRecords: [],
    untouchable: null,
    visiblePokemon: new Set<DexEntry>(),
  });

  const { playLevelUp } = usePlaySounds();
  const { addPlayTime, recordRun, addElimination } = useTypingRecords();

  const levelUp = () => {
    typingState.level++;
    playLevelUp();
  };

  const hasPokemon = (pokemon: DexEntry) => {
    return typingState.visiblePokemon.has(pokemon);
  };

  const addPokemon = (pokemon: DexEntry) => {
    typingState.visiblePokemon.add(pokemon);
  };

  const resetRun = () => {
    typingState.level = 1;
    typingState.level6Seconds = 0;
    typingState.lives = MAX_LIVES;
    typingState.eliminations = 0;
    typingState.newRecords = [];
    typingState.untouchable = null;
    typingState.visiblePokemon.clear();
  };

  // Called every active second of a run
  const tickRun = () => {
    addPlayTime(1);

    if (typingState.level >= TOP_LEVEL) {
      typingState.level6Seconds++;
    }
  };

  // The run ends by losing the last life: only then do records count
  const finishRun = () => {
    const { bonusState } = useBonus();
    const { timerState } = useTimer();

    typingState.newRecords = recordRun({
      eliminations: typingState.eliminations,
      level6Time: typingState.level6Seconds,
      score: bonusState.score,
      time: timerState.elapsed ?? 0,
      untouchable: typingState.untouchable ?? typingState.eliminations,
    });
  };

  // A Pokémon that reached the end of the screen costs a life. Returns whether a life was lost.
  const escapePokemon = (pokemon: DexEntry) => {
    const { giveUp } = useGameFlow();
    if (typingState.lives <= 0 || !typingState.visiblePokemon.delete(pokemon)) return false;

    typingState.lives--;
    typingState.untouchable ??= typingState.eliminations;
    typingState.visiblePokemon.clear();

    if (typingState.lives <= 0) {
      finishRun();
      giveUp();
    }

    return true;
  };

  const removeFoundPokemon = (found: DexEntry[]) => {
    found.forEach((pokemon) => {
      if (!typingState.visiblePokemon.delete(pokemon)) return;

      typingState.eliminations++;
      addElimination();

      if (typingState.eliminations % FOUND_PER_LEVEL === 0) {
        levelUp();
      }
    });
  };

  const enterTypingMode = () => {
    typingState.isTypingMode = true;
    resetRun();
  };

  const exitTypingMode = () => {
    typingState.isTypingMode = false;
    typingState.visiblePokemon.clear();
  };

  const setTypingState = (newTypingState: Pick<TypingState, 'isTypingMode'>) => {
    typingState.isTypingMode = newTypingState.isTypingMode;
  };

  const spawn = async () => {
    const { getRandomRemainingPokemon } = usePokemons();
    await loadAnimatedSprites();

    let retries = 0;
    while (retries < MAX_SPAWN_RETRIES) {
      const newPokemon = getRandomRemainingPokemon();

      if (newPokemon && getAnimation(newPokemon.id) && !typingState.visiblePokemon.has(newPokemon)) {
        typingState.visiblePokemon.add(newPokemon);
        return;
      }
      retries++;
    }
  };

  return {
    addPokemon,
    enterTypingMode,
    escapePokemon,
    exitTypingMode,
    hasPokemon,
    levelUp,
    removeFoundPokemon,
    resetRun,
    setTypingState,
    spawn,
    tickRun,
    typingState,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTypingSurvival, import.meta.hot));
}
