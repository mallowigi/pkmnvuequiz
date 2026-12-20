import { useDebounceFn } from '@vueuse/core';
import { storeToRefs } from 'pinia';
import { ref } from 'vue';

import { useFirebase } from '@/composables/useFirebase.ts';
import { useSaveSlots } from '@/composables/useSaveSlots.ts';
import { useSpawnSchedule } from '@/composables/useSpawnSchedule.ts';
import { usePageTitle } from '@/composables/useTitle.ts';
import { LOCAL_STORAGE_NAME_KEY, LOCAL_STORAGE_KEY, VERSION } from '@/data/global';
import { i18n } from '@/main.ts';
import { parseSaveData } from '@/schemas/saveData.schema.ts';
import { useAttackDexState } from '@/stores/useAttackDexState.ts';
import { useAttacks } from '@/stores/useAttacks.ts';
import { useBonus } from '@/stores/useBonus.ts';
import { useCurrentBox } from '@/stores/useCurrentBox.ts';
import { useCurrentGen } from '@/stores/useCurrentGen.ts';
import { useCurrentType } from '@/stores/useCurrentType.ts';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { useMessages } from '@/stores/useMessages.ts';
import { usePokemons } from '@/stores/usePokemons.ts';
import { useProfile } from '@/stores/useProfile.ts';
import { useRooms } from '@/stores/useRooms.ts';
import { useSettings } from '@/stores/useSettings.ts';
import { useSkips } from '@/stores/useSkips.ts';
import { useState } from '@/stores/useState.ts';
import { useTimer } from '@/stores/useTimer.ts';
import { useTouches } from '@/stores/useTouches.ts';
import { useTypingSurvival } from '@/stores/useTypingSurvival.ts';
import { useWanderers } from '@/stores/useWanderers.ts';
import type {
  SaveData,
  SaveDataBase,
  OwnerState,
  PokemonProgress,
  AttackProgress,
  Gen,
  Type,
  CloudSaveSlot,
} from '@/types.ts';
import { normalizeName } from '@/utils/utils.ts';

const ready = ref(false);

const debouncedSaveToFirebase = useDebounceFn(
  (savedState: SaveData) => {
    const { roomState } = useRooms();
    if (roomState.isActive) return;

    const { settingsState } = useSettings();
    const { isInGame } = storeToRefs(useGameFlow());
    if (!settingsState.autoSync || !isInGame.value) {
      return;
    }
    const { saveUserState } = useFirebase();
    void saveUserState(savedState);
  },
  1000,
  { maxWait: 15000 },
);

export const useSavedData = () => {
  const { showUserMessage } = useMessages();
  const { deleteUserState } = useFirebase();
  const { getSaveSlotSummary } = useSaveSlots();
  const { setTitle } = usePageTitle();
  const { roomState } = useRooms();

  const setReady = () => {
    ready.value = true;
  };

  const getSavedName = () => {
    const savedStateStr = sessionStorage.getItem(LOCAL_STORAGE_NAME_KEY);
    if (!savedStateStr) {
      return null;
    }
    return sessionStorage.getItem(LOCAL_STORAGE_NAME_KEY);
  };

  const setSavedName = (name: string) => {
    sessionStorage.setItem(LOCAL_STORAGE_NAME_KEY, name);
  };

  const hasSavedState = () => {
    const savedStateStr = sessionStorage.getItem(LOCAL_STORAGE_KEY);
    if (!savedStateStr) {
      return false;
    }

    try {
      const result = parseSaveData(JSON.parse(savedStateStr));
      return result.success;
    } catch (error) {
      console.error('Failed to parse autosave data.', error);
      return false;
    }
  };

  const getSavedState = (): SaveData => {
    const { state } = useState();
    const { settingsState } = useSettings();
    const { currentGenState } = useCurrentGen();
    const { currentBoxState } = useCurrentBox();
    const { currentTypeState } = useCurrentType();
    const { pokemonState } = usePokemons();
    const { timerState } = useTimer();
    const { flowState } = useGameFlow();
    const { touchesState } = useTouches();
    const { bonusState } = useBonus();
    const { skipsState } = useSkips();
    const { attackDexState } = useAttackDexState();
    const { typingState } = useTypingSurvival();
    const { attacksState } = useAttacks();

    const pokemonFound: PokemonProgress['pokemonFound'] = [];
    const pokemonShadowed: PokemonProgress['pokemonShadowed'] = [];
    const shinyPokemon: PokemonProgress['shinyPokemon'] = [];

    pokemonState.pokemonStatuses.forEach((status, name) => {
      if (status.isFound) {
        pokemonFound.push({ id: name, lastFoundAt: status.lastFoundAt });
      }
      if (status.isShadowed) {
        pokemonShadowed.push({ id: name, lastShadowedAt: status.lastShadowedAt });
      }
      if (status.isShiny) {
        shinyPokemon.push({ id: name });
      }
    });

    const attacksFound: AttackProgress['attacksFound'] = [];
    const attacksShadowed: AttackProgress['attacksShadowed'] = [];

    attacksState.attackStatuses.forEach((status, name) => {
      if (status.isFound) {
        attacksFound.push({ id: name, lastFoundAt: status.lastFoundAt });
      }
      if (status.isShadowed) {
        attacksShadowed.push({ id: name, lastShadowedAt: status.lastShadowedAt });
      }
    });

    const baseState = {
      ...state,
      ...settingsState,
      ...touchesState,
      attackDexState,
      attackProgress: {
        attacksFound,
        attacksShadowed,
      },
      challengeMode: flowState.challengeMode,
      dailyChallengeDate: flowState.dailyChallengeDate,
      gameSelectionState: null,
      languages: Array.from(settingsState.languages),
      pokemonProgress: {
        pokemonFound,
        pokemonShadowed,
        shinyPokemon,
      },
      score: bonusState.score,
      sessionId: flowState.sessionId,
      skipScore: skipsState.skipScore,
      skips: skipsState.skips,
      timer: {
        ...timerState,
        savedAt: Date.now(),
      },
      typingSurvivalState: { isTypingMode: typingState.isTypingMode },
      version: VERSION as typeof VERSION,
    };

    switch (state.gameMode) {
      case 'gen':
        return {
          ...baseState,
          currentBox: currentBoxState.currentBox ?? null,
          currentMegaBox: null,
          currentSpecialBox: null,
          currentType: null,
          currentTypes: [],
          gameMode: 'gen',
          gens: Array.from(currentGenState.gens) as [Gen, ...Gen[]],
          types: [],
        };

      case 'types':
        return {
          ...baseState,
          currentBox: null,
          currentMegaBox: null,
          currentSpecialBox: null,
          currentType: currentTypeState.shuffledType,
          currentTypes: Array.from(currentTypeState.currentTypes),
          gameMode: 'types',
          gens: [],
          types: Array.from(currentTypeState.currentTypes) as [Type, ...Type[]],
        };

      case 'special':
        return {
          ...baseState,
          currentBox: null,
          currentMegaBox: null,
          currentSpecialBox: currentBoxState.currentSpecialBox ?? null,
          currentType: null,
          currentTypes: [],
          gameMode: 'special',
          gens: [],
          types: [],
        };

      case 'mega':
        return {
          ...baseState,
          currentBox: null,
          currentMegaBox: currentBoxState.currentMegaBox ?? null,
          currentSpecialBox: null,
          currentType: null,
          currentTypes: [],
          gameMode: 'mega',
          gens: [],
          types: [],
        };

      case 'movetype':
        return {
          ...baseState,
          currentBox: currentBoxState.currentBox ?? null,
          currentMegaBox: null,
          currentSpecialBox: null,
          currentType: null,
          currentTypes: [],
          gameMode: 'movetype',
          gens: [],
          types: [],
        };

      case 'full':
      default:
        return {
          ...baseState,
          currentBox: currentBoxState.currentBox ?? null,
          currentMegaBox: null,
          currentSpecialBox: null,
          currentType: null,
          currentTypes: [],
          gameMode: 'full',
          gens: [],
          types: [],
        };
    }
  };

  const saveState = () => {
    if (roomState.isActive) return;

    const savedState = getSavedState();

    // Simulate a download by creating a blob and a temporary link
    const blob = new Blob([JSON.stringify(savedState)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;

    const [date, time] = new Date().toISOString().split('T');
    const formatDate = date.replace(/-/g, '_');
    const formatTime = time.replace(/:/g, '_').split('.')[0];
    link.download = `pkmn_quiz_state_${formatDate}_${formatTime}.json`;
    document.body.appendChild(link);

    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const autoSave = async (saveToFirebase = false) => {
    // Prevent autosaving until app is ready
    if (!ready.value) return;

    const roomsStore = useRooms();
    const { isOwner } = storeToRefs(roomsStore);
    const { saveOwnerState, roomState } = roomsStore;

    // If in multiplayer mode, prevent any local saving
    if (roomState.isActive) {
      if (saveToFirebase && isOwner.value) {
        await saveOwnerState();
      }
      return;
    }

    const { flowState } = useGameFlow();
    if (flowState.isEnded || flowState.isGivenUp) {
      removeAutoSave();
      if (flowState.sessionId) {
        await deleteUserState(flowState.sessionId);
      }
      return;
    }

    const { state } = useState();
    if (!state.gameMode) {
      return;
    }

    const savedState = getSavedState();

    sessionStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(savedState));

    if (saveToFirebase) {
      await debouncedSaveToFirebase(savedState);
    }
  };

  const removeAutoSave = () => {
    sessionStorage.removeItem(LOCAL_STORAGE_KEY);
  };

  const applyPartialState = (partialState: Partial<SaveData> | Partial<OwnerState> | Partial<SaveDataBase>) => {
    const parsedState = parseSaveData({ ...getSavedState(), ...partialState });
    if (!parsedState.success) {
      console.error('Failed to apply partial state: Invalid data.', parsedState.error.issues);
      showUserMessage(i18n.global.t('failedToLoadQuizInvalid'), 'error');
      return false;
    }

    applyValidatedState(parsedState.data);
    return true;
  };

  const applyState = (loadedState: unknown) => {
    const { isDailyChallengeOver } = useProfile();

    const parsedState = parseSaveData(loadedState);
    if (!parsedState.success) {
      console.error('Failed to apply state: Invalid data.', parsedState.error.issues);
      showUserMessage(i18n.global.t('failedToLoadQuizInvalid'), 'error');
      return false;
    }

    // A save cannot bring back a Completed or past Daily Challenge
    const { dailyChallengeDate } = parsedState.data;
    if (dailyChallengeDate && isDailyChallengeOver(dailyChallengeDate)) {
      showUserMessage(i18n.global.t('dailyChallengeOver'), 'error');
      return false;
    }

    applyValidatedState(parsedState.data);
    return true;
  };

  const applyValidatedState = (loadedState: SaveData) => {
    const { setState } = useState();
    const { setCurrentGens } = useCurrentGen();
    const { setCurrentBox, setCurrentSpecialBox, setCurrentMegaBox } = useCurrentBox();
    const { setCurrentTypes } = useCurrentType();
    const { setShuffledType } = useCurrentType();
    const { resetFlowState, setFlowState } = useGameFlow();
    const { pokemonState, resetPokemonState, findPokemon } = usePokemons();
    const { resetTimer, setTimerState } = useTimer();
    const { setLanguages, resetLanguages, setSettingsState } = useSettings();
    const { setTouchesState } = useTouches();
    const { setScore } = useBonus();
    const { setSkips } = useSkips();
    const { setAttackDexState } = useAttackDexState();
    const { setTypingState } = useTypingSurvival();
    const { attacksState, resetAttacksState, findAttack } = useAttacks();
    const { addWanderers } = useWanderers();
    const { startSpawn } = useSpawnSchedule();

    const {
      currentTypes,
      currentType,
      currentBox,
      currentSpecialBox,
      currentMegaBox,
      languages,
      pokemonProgress,
      attackProgress,
      timer,
      gameSelectionState,
      challengeMode,
      dailyChallengeDate,
      score,
      skipScore,
      skips,
      attackDexState,
      typingSurvivalState,
      version: _version,
      ...statePayload
    } = loadedState as Partial<SaveData>;

    const { pokemonFound, pokemonShadowed, shinyPokemon } = pokemonProgress ?? {};
    const { attacksFound, attacksShadowed } = attackProgress ?? {};
    const { isLimited, minutes, startTime, elapsed } = timer ?? {};

    // Languages
    resetLanguages();
    setLanguages(languages ?? []);

    // Type
    setCurrentTypes(currentTypes ?? []);
    setShuffledType(currentType ?? null);

    // Box
    setCurrentBox(currentBox ?? null);
    setCurrentSpecialBox(currentSpecialBox ?? null);
    setCurrentMegaBox(currentMegaBox ?? null);

    // Gen
    setCurrentGens(statePayload.gens ?? []);

    // Pokemon progress
    resetPokemonState();

    pokemonFound?.forEach((entry) => {
      const { id: name, lastFoundAt } = entry;

      const found = findPokemon(name);
      const nameToFound = found && found.length > 0 ? normalizeName(found[0].baseName) : name;
      const status = pokemonState.pokemonStatuses.get(nameToFound);

      if (status) {
        status.isFound = true;
        status.lastFoundAt = lastFoundAt;
      } else {
        pokemonState.pokemonStatuses.set(nameToFound, {
          isFound: true,
          isMissed: false,
          isShadowed: false,
          isShiny: false,
          lastFoundAt,
          lastShadowedAt: null,
        });
      }
    });

    pokemonShadowed?.forEach((entry) => {
      const { id: name, lastShadowedAt } = entry;

      const found = findPokemon(name);
      const nameToShadow = found && found.length > 0 ? normalizeName(found[0].baseName) : name;
      const status = pokemonState.pokemonStatuses.get(nameToShadow);

      if (status) {
        status.isShadowed = true;
        status.lastShadowedAt = lastShadowedAt;
      } else {
        pokemonState.pokemonStatuses.set(nameToShadow, {
          isFound: false,
          isMissed: false,
          isShadowed: true,
          isShiny: false,
          lastFoundAt: null,
          lastShadowedAt,
        });
      }
    });

    shinyPokemon?.forEach((entry) => {
      const { id: name } = entry;

      const found = findPokemon(name);
      const nameToShiny = found && found.length > 0 ? normalizeName(found[0].baseName) : name;
      const status = pokemonState.pokemonStatuses.get(nameToShiny);

      if (status) {
        status.isShiny = true;
      } else {
        pokemonState.pokemonStatuses.set(nameToShiny, {
          isFound: false,
          isMissed: false,
          isShadowed: false,
          isShiny: true,
          lastFoundAt: null,
          lastShadowedAt: null,
        });
      }
    });

    // Attack progress
    resetAttacksState();

    attacksFound?.forEach((entry) => {
      const { id: name, lastFoundAt } = entry;

      const found = findAttack(name);
      const nameToFound = found && found.length > 0 ? normalizeName(found[0].name) : name;
      const status = attacksState.attackStatuses.get(nameToFound);

      if (status) {
        status.isFound = true;
        status.lastFoundAt = lastFoundAt;
      } else {
        attacksState.attackStatuses.set(nameToFound, {
          isFound: true,
          isMissed: false,
          isShadowed: false,
          lastFoundAt,
          lastShadowedAt: null,
        });
      }
    });

    attacksShadowed?.forEach((entry) => {
      const { id: name, lastShadowedAt } = entry;

      const found = findAttack(name);
      const nameToShadow = found && found.length > 0 ? normalizeName(found[0].name) : name;
      const status = attacksState.attackStatuses.get(nameToShadow);

      if (status) {
        status.isShadowed = true;
        status.lastShadowedAt = lastShadowedAt;
      } else {
        attacksState.attackStatuses.set(nameToShadow, {
          isFound: false,
          isMissed: false,
          isShadowed: true,
          lastFoundAt: null,
          lastShadowedAt,
        });
      }
    });

    // Timer
    resetTimer();
    setTimerState({
      elapsed: elapsed ?? 0,
      isLimited: isLimited ?? false,
      minutes: minutes ?? 35,
      startTime: startTime ?? null,
    });

    // Game flow
    resetFlowState();

    setFlowState({
      challengeMode: challengeMode,
      dailyChallengeDate: dailyChallengeDate ?? null,
      gameSelectionState: gameSelectionState,
      isStarted: true,
      sessionId: statePayload.sessionId ?? crypto.randomUUID(),
    });

    // State
    setState({
      gameMode: statePayload.gameMode ?? null,
      isDark: statePayload.isDark ?? false,
      mode: statePayload.mode ?? 'normal',
      withBoxShuffle: statePayload.withBoxShuffle ?? false,
      withShadows: statePayload.withShadows ?? false,
      withTypeShuffle: statePayload.withTypeShuffle ?? false,
    });

    setSettingsState({
      autoPause: statePayload.autoPause ?? false,
      autoSync: statePayload.autoSync ?? false,
      avatar: statePayload.avatar ?? null,
      name: statePayload.name ?? null,
      withCriesHelper: statePayload.withCriesHelper ?? false,
      withCycleRegions: statePayload.withCycleRegions ?? true,
      withCycleSprites: statePayload.withCycleSprites ?? true,
      withCycleTypes: statePayload.withCycleTypes ?? true,
      withInitialsHelper: statePayload.withInitialsHelper ?? false,
      withScrollIntoView: statePayload.withScrollIntoView ?? true,
      withShadowHelper: statePayload.withShadowHelper ?? false,
      withShinies: statePayload.withShinies ?? false,
      withSound: statePayload.withSound ?? true,
      withSpelling: statePayload.withSpelling ?? false,
      withWanderers: statePayload.withWanderers ?? true,
    });

    setTouchesState({
      boxShuffleClicks: statePayload.boxShuffleClicks ?? 0,
      shiniesDiscovered: statePayload.shiniesDiscovered ?? 0,
      spellingClicks: statePayload.spellingClicks ?? 0,
      summonedCries: statePayload.summonedCries ?? 0,
      summonedInitials: statePayload.summonedInitials ?? 0,
      summonedShadows: statePayload.summonedShadows ?? 0,
      toggledAutoPause: statePayload.toggledAutoPause ?? false,
      toggledCheat: statePayload.toggledCheat ?? false,
      toggledCriesHelper: statePayload.toggledCriesHelper ?? false,
      toggledDisplayShadows: statePayload.toggledDisplayShadows ?? false,
      toggledInitialsHelper: statePayload.toggledInitialsHelper ?? false,
      toggledLanguage: statePayload.toggledLanguage ?? false,
      toggledMissingno: statePayload.toggledMissingno ?? false,
      toggledShadowHelper: statePayload.toggledShadowHelper ?? false,
      toggledShinyCharm: statePayload.toggledShinyCharm ?? false,
      toggledSpelling: statePayload.toggledSpelling ?? false,
      typeShuffleClicks: statePayload.typeShuffleClicks ?? 0,
    });

    // Bonus and Skips
    setScore(score ?? 0);
    setSkips({
      skipScore: skipScore ?? 0,
      skips: skips ?? 0,
    });

    // Attack Dex
    setAttackDexState({
      isAttackDex: attackDexState?.isAttackDex ?? false,
    });

    setTypingState({
      isTypingMode: typingSurvivalState?.isTypingMode ?? false,
    });

    startSpawn();

    addWanderers();

    showUserMessage(i18n.global.t('quizLoaded'));
    setTitle();
  };

  const loadState = (e: Event) => {
    if (roomState.isActive) return;

    const target = e.target as HTMLInputElement;
    const files = Array.from(target.files || []);
    if (files.length === 0) {
      return;
    }

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      try {
        const result = e.target?.result;
        if (typeof result !== 'string') {
          throw new Error('Save file did not contain text data.');
        }

        const parsedState = parseSaveData(JSON.parse(result));
        if (!parsedState.success) {
          console.error('Failed to load state: Invalid save data.', parsedState.error.issues);
          showUserMessage(i18n.global.t('failedToLoadQuizInvalid'), 'error');
          return;
        }

        if (applyState(parsedState.data)) {
          setReady();
        }
      } catch (error) {
        console.error('Failed to load state: Invalid file format.', error);
        showUserMessage(i18n.global.t('failedToLoadQuizFormat'), 'error');
      }
    };
    reader.readAsText(file);
  };

  const hasFirebaseData = async () => {
    if (roomState.isActive) return false;

    const { listUserSaves } = useFirebase();
    const saves = await listUserSaves();
    return saves.length > 0;
  };

  /** Lists the user's cloud save slots as display-ready summaries, most recent first. */
  const listCloudSaves = async (): Promise<CloudSaveSlot[]> => {
    if (roomState.isActive) return [];

    const { listUserSaves } = useFirebase();
    const { flowState } = useGameFlow();
    const rawSlots = await listUserSaves();

    const slots: CloudSaveSlot[] = [];
    for (const { sessionId, data, updatedAt } of rawSlots) {
      const parsedState = parseSaveData(data);
      if (!parsedState.success) {
        console.error('Skipping invalid cloud save slot.', sessionId, parsedState.error.issues);
        continue;
      }

      const save = parsedState.data;
      slots.push({
        elapsed: save.timer.elapsed ?? 0,
        gameMode: save.gameMode,
        isCurrent: sessionId === flowState.sessionId,
        score: save.score,
        sessionId,
        summary: getSaveSlotSummary(save),
        updatedAt,
      });
    }
    return slots;
  };

  /** Whether the active tab currently has an unfinished game in progress (paused or not). */
  const hasActiveLocalGame = () => {
    const { flowState } = useGameFlow();
    return flowState.isStarted && !flowState.isEnded && !flowState.isGivenUp;
  };

  const loadFromFirebase = async (sessionId: string) => {
    if (roomState.isActive) return false;

    const { loadUserState } = useFirebase();
    const userState = await loadUserState(sessionId);
    if (!userState) {
      return false;
    }

    try {
      const parsedState = parseSaveData(userState);
      if (!parsedState.success) {
        console.error('Failed to load cloud save: Invalid data.', parsedState.error.issues);
        showUserMessage(i18n.global.t('failedToLoadQuizInvalid'), 'error');
        return false;
      }

      if (applyState(parsedState.data)) {
        setReady();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to load cloud save: Invalid data.', error);
      showUserMessage(i18n.global.t('failedToLoadQuizInvalid'), 'error');
      return false;
    }
  };

  const saveToFirebase = async () => {
    if (roomState.isActive) return false;

    const savedState = getSavedState();
    const { saveUserState } = useFirebase();
    return await saveUserState(savedState);
  };

  const loadAutoSave = async () => {
    if (roomState.isActive) return false;

    const savedStateStr = sessionStorage.getItem(LOCAL_STORAGE_KEY);
    if (!savedStateStr) {
      return false;
    }

    try {
      const parsedState = parseSaveData(JSON.parse(savedStateStr));
      if (!parsedState.success) {
        console.error('Failed to load autosave: Invalid data.', parsedState.error.issues);
        showUserMessage(i18n.global.t('failedToLoadQuizInvalid'), 'error');
        return false;
      }

      if (applyState(parsedState.data)) {
        setReady();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to load autosave: Invalid data.', error);
      showUserMessage(i18n.global.t('failedToLoadQuizInvalid'), 'error');
      return false;
    }
  };

  return {
    applyPartialState,
    applyState,
    autoSave,
    getSavedName,
    getSavedState,
    hasActiveLocalGame,
    hasFirebaseData,
    hasSavedState,
    listCloudSaves,
    loadAutoSave,
    loadFromFirebase,
    loadState,
    removeAutoSave,
    saveState,
    saveToFirebase,
    setReady,
    setSavedName,
  };
};
