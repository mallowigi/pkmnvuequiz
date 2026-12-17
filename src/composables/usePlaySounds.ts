import { useSound } from '@vueuse/sound';
import { Howler } from 'howler';
import { ref } from 'vue';

import { useGameFlow } from '@/stores/useGameFlow.ts';
import { useSettings } from '@/stores/useSettings.ts';
import type { PokemonInfo } from '@/types.ts';

// Mobile browsers suspend (or "interrupt") the shared Web Audio AudioContext when the app is
// backgrounded, e.g. switching to another app, and Howler doesn't resume it automatically once
// foregrounded again, so every sound silently fails to play. Registered once at module load,
// regardless of how many components call `usePlaySounds()`.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;

    const ctx = Howler.ctx;
    if (ctx && ctx.wanderingState !== 'running') {
      void ctx.resume();
    }
  });
}

export const usePlaySounds = () => {
  const { settingsState } = useSettings();
  const { flowState } = useGameFlow();
  const soundFile = ref();

  const { play } = useSound(soundFile, { interrupt: true, volume: 0.5 });

  const playbackRate = () => {
    if (flowState.missingno) {
      return Math.random() * (1.5 - 0.5) + 0.5; // Random playback rate between 0.5 and 1.5
    }
    return 1;
  };

  const playFanfare = () => {
    if (!settingsState.withSound) return;

    soundFile.value = 'assets/sounds/finish.mp3';
    setTimeout(() => {
      play();
    }, 50);
  };

  const playFailSound = () => {
    if (!settingsState.withSound) return;

    soundFile.value = 'assets/sounds/wrong.mp3';
    setTimeout(() => {
      play();
    }, 50);
  };

  const playLifeDown = () => {
    if (!settingsState.withSound) return;

    soundFile.value = 'assets/sounds/statsdown.mp3';
    setTimeout(() => {
      play();
    }, 50);
  };

  const playLevelUp = () => {
    if (!settingsState.withSound) return;

    soundFile.value = 'assets/sounds/levelup.mp3';
    setTimeout(() => {
      play();
    }, 50);
  };

  const playPokemonCry = (pokemonId: number) => {
    if (!settingsState.withSound) return;

    soundFile.value = `assets/sounds/latest/${pokemonId}.ogg`;
    setTimeout(() => {
      play({
        playbackRate: playbackRate(),
      });
    }, 50);
  };

  const playClick = () => {
    if (!settingsState.withSound) return;

    soundFile.value = 'assets/sounds/click.wav';
    setTimeout(() => {
      play();
    }, 50);
  };

  const playAchievement = () => {
    if (!settingsState.withSound) return;

    soundFile.value = 'assets/sounds/gbashiny.mp3';
    setTimeout(() => {
      play();
    }, 50);
  };

  const playShiny = (pokemon: PokemonInfo) => {
    if (!settingsState.withSound) return;

    switch (true) {
      case ['kanto', 'johto'].includes(pokemon.box):
        soundFile.value = 'assets/sounds/gbshiny.mp3';
        break;
      case ['hoenn', 'sinnoh', 'unova'].includes(pokemon.box):
        soundFile.value = 'assets/sounds/gbashiny.mp3';
        break;
      case ['kalos', 'kalosmega', 'hoennmega', 'alola', 'pokemongo'].includes(pokemon.box):
        soundFile.value = 'assets/sounds/dsshiny.mp3';
        break;
      default:
        soundFile.value = 'assets/sounds/shiny.mp3';
    }

    setTimeout(() => {
      play();
    }, 50);
  };

  const playMissingno = () => {
    if (!settingsState.withSound) return;

    soundFile.value = 'assets/sounds/missingno.mp3';
    setTimeout(() => {
      play({
        playbackRate: Math.random() * (1.5 - 0.5) + 0.5, // Random playback rate between 0.5 and 1.5
      });
    }, 50);
  };

  return {
    playAchievement,
    playClick,
    playFailSound,
    playFanfare,
    playLevelUp,
    playLifeDown,
    playMissingno,
    playPokemonCry,
    playShiny,
  };
};
