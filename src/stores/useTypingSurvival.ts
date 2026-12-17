import { acceptHMRUpdate, defineStore } from 'pinia';
import { reactive } from 'vue';

import type { DexEntry } from '@/composables/useCurrentDex.ts';
import { usePlaySounds } from '@/composables/usePlaySounds.ts';
import { getAnimation, loadAnimatedSprites } from '@/data/wanderingSprites.ts';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { usePokemons } from '@/stores/usePokemons.ts';

export const MAX_LIVES = 3;
const MAX_SPAWN_RETRIES = 40;
const FOUND_PER_LEVEL = 10;

type TypingState = {
  isTypingMode: boolean;
  level: number;
  lives: number;
  eliminations: number;
  visiblePokemon: Set<DexEntry>;
};

export const useTypingSurvival = defineStore('typingSurvival', () => {
  const typingState = reactive<TypingState>({
    eliminations: 0,
    isTypingMode: false,
    level: 1,
    lives: MAX_LIVES,
    visiblePokemon: new Set<DexEntry>(),
  });

  const { playLevelUp } = usePlaySounds();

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
    typingState.lives = MAX_LIVES;
    typingState.eliminations = 0;
    typingState.visiblePokemon.clear();
  };

  // A Pokémon that reached the end of the screen costs a life. Returns whether a life was lost.
  const escapePokemon = (pokemon: DexEntry) => {
    const { giveUp } = useGameFlow();
    if (typingState.lives <= 0 || !typingState.visiblePokemon.delete(pokemon)) return false;

    typingState.lives--;

    if (typingState.lives <= 0) {
      giveUp();
    }

    return true;
  };

  const removeFoundPokemon = (found: DexEntry[]) => {
    found.forEach((pokemon) => {
      if (!typingState.visiblePokemon.delete(pokemon)) return;

      typingState.eliminations++;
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
    typingState,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTypingSurvival, import.meta.hot));
}
