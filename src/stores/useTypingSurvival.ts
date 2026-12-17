import { acceptHMRUpdate, defineStore } from 'pinia';
import { reactive } from 'vue';

import type { DexEntry } from '@/composables/useCurrentDex.ts';
import { getAnimation, loadAnimatedSprites } from '@/data/wanderingSprites.ts';
import { usePokemons } from '@/stores/usePokemons.ts';

const MAX_SPAWN_RETRIES = 40;

type TypingState = {
  isTypingMode: boolean;
  level: number;
  visiblePokemon: Set<DexEntry>;
};

export const useTypingSurvival = defineStore('typingSurvival', () => {
  const typingState = reactive<TypingState>({
    isTypingMode: false,
    level: 1,
    visiblePokemon: new Set<DexEntry>(),
  });

  const levelUp = () => {
    typingState.level++;
  };

  const hasPokemon = (pokemon: DexEntry) => {
    return typingState.visiblePokemon.has(pokemon);
  };

  const addPokemon = (pokemon: DexEntry) => {
    typingState.visiblePokemon.add(pokemon);
  };

  const resetRun = () => {
    typingState.level = 1;
    typingState.visiblePokemon.clear();
  };

  const removePokemon = (pokemon: DexEntry) => {
    typingState.visiblePokemon.delete(pokemon);
  };

  const removeFoundPokemon = (found: DexEntry[]) => {
    found.forEach((pokemon) => typingState.visiblePokemon.delete(pokemon));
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
    exitTypingMode,
    hasPokemon,
    levelUp,
    removeFoundPokemon,
    removePokemon,
    resetRun,
    setTypingState,
    spawn,
    typingState,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTypingSurvival, import.meta.hot));
}
