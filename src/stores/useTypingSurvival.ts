import { acceptHMRUpdate, defineStore } from 'pinia';
import { computed, reactive } from 'vue';

import { useTimer } from '@/stores/useTimer.ts';
import type { PokemonInfo } from '@/types.ts';

const LEVEL_DURATION = 30;
const MAX_LEVEL = 12;

type TypingState = {
  isTypingMode: boolean;
  visiblePokemon: PokemonInfo[];
};

export const useTypingSurvival = defineStore('typingSurvival', () => {
  const { timerState } = useTimer();
  const typingState = reactive<TypingState>({
    isTypingMode: false,
    visiblePokemon: [],
  });

  const level = computed(() => {
    return Math.min(MAX_LEVEL, 1 + Math.floor(timerState.elapsed / LEVEL_DURATION));
  });

  const enterTypingMode = () => {
    typingState.isTypingMode = true;
  };

  const exitTypingMode = () => {
    typingState.isTypingMode = false;
    typingState.visiblePokemon = [];
  };

  const setTypingState = (newTypingState: Pick<TypingState, 'isTypingMode'>) => {
    typingState.isTypingMode = newTypingState.isTypingMode;
  };

  return {
    enterTypingMode,
    exitTypingMode,
    level,
    setTypingState,
    typingState,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTypingSurvival, import.meta.hot));
}
