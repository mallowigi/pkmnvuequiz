import { defineStore, acceptHMRUpdate, storeToRefs } from 'pinia';
import { reactive, computed, ref, watch } from 'vue';

import { useAchievements } from '@/composables/useAchievements.ts';
import { useAppBreakpoints } from '@/composables/useAppBreakpoints.ts';
import { useCurrentDex } from '@/composables/useCurrentDex.ts';
import { useFirebase } from '@/composables/useFirebase.ts';
import { useLastInput } from '@/composables/useLastInput.ts';
import { usePlaySounds } from '@/composables/usePlaySounds.ts';
import { useSavedData } from '@/composables/useSavedData.ts';
import { useSpawnSchedule } from '@/composables/useSpawnSchedule.ts';
import { useVoice } from '@/composables/useVoice.ts';
import { i18n } from '@/main.ts';
import { useBonus } from '@/stores/useBonus.ts';
import { useCurrentGen } from '@/stores/useCurrentGen.ts';
import { useCurrentType } from '@/stores/useCurrentType.ts';
import { useDialogs } from '@/stores/useDialogs.ts';
import { useGlobalStats } from '@/stores/useGlobalStats.ts';
import { useMessages } from '@/stores/useMessages.ts';
import { useProfile } from '@/stores/useProfile.ts';
import { useRooms } from '@/stores/useRooms.ts';
import { useTimer } from '@/stores/useTimer.ts';
import { useTouches } from '@/stores/useTouches.ts';
import { useTypingRecords } from '@/stores/useTypingRecords.ts';
import { useTypingSurvival } from '@/stores/useTypingSurvival.ts';
import { useCurrentStrategy } from '@/strategies/useCurrentStrategy.ts';
import type { GameFlowState, GameSelectionState, ChallengeMode } from '@/types.ts';

export const useGameFlow = defineStore('gameFlow', () => {
  const { playFanfare, playMissingno } = usePlaySounds();
  const { removeAutoSave } = useSavedData();
  const { showRemaining } = useCurrentDex();
  const strategy = useCurrentStrategy();
  const {
    incrementGameOvers,
    incrementPlays,
    incrementMobilePlays,
    incrementTimeAttackPlays,
    incrementMultiplayerPlays,
  } = useGlobalStats();
  const { timerState, startTimer } = useTimer();
  const { isMobile } = useAppBreakpoints();
  const { toggledMissingno, toggledCheat } = useTouches();
  const { resetInput } = useLastInput();
  const { resetBonus, pauseBonus, resumeBonus } = useBonus();
  const { typingState } = useTypingSurvival();
  const { startTypeCycle, stopTypeCycle } = useCurrentType();
  const { startGenCycle, stopGenCycle } = useCurrentGen();
  const { stopVoice } = useVoice();
  const { addRun } = useTypingRecords();
  const { roomState, joinOrCreateRoom, destroyRoom } = useRooms();
  const { setDialog } = useDialogs();
  const { showUserMessage } = useMessages();
  const { startSpawn, stopSpawn, pauseSpawn, resumeSpawn } = useSpawnSchedule();

  const flowState = reactive<GameFlowState>({
    challengeMode: 'free',
    dailyChallengeDate: null,
    gameSelectionState: 'new',
    isEnded: false,
    isGivenUp: false,
    isPaused: false,
    isSettingsOpen: false,
    isStarted: false,
    missingno: false,
    sessionId: null,
  });

  let roomWatcher: (() => void) | null = null;
  let countdownTimer: ReturnType<typeof setInterval>;
  const resumeCountdown = ref(0);

  const initRoom = async () => {
    if (!roomState.room) return;

    const { auth } = useFirebase();
    if (!auth.currentUser?.uid) {
      showUserMessage(i18n.global.t('userNotAuthenticated'), 'error');
      return;
    }

    const roomName = roomState.room;
    // Destroy previous room
    if (roomState.isActive) {
      setDialog('deleteRoom', async () => {
        destroyRoom();
        await tryJoinRoom(auth.currentUser?.uid, roomName);
      });
    } else {
      await tryJoinRoom(auth.currentUser?.uid, roomName);
    }
  };

  const tryJoinRoom = async (userId: string | undefined, roomName: string) => {
    const joinOutcome = await joinOrCreateRoom(roomName, userId ?? '');
    if (joinOutcome === 'invalid' || joinOutcome === 'failed') {
      setGameSelectionState('createRoom');
      return;
    }

    watchRoom();
  };

  const watchRoom = () => {
    roomWatcher?.();

    const { auth } = useFirebase();
    if (!auth.currentUser?.uid) {
      showUserMessage(i18n.global.t('userNotAuthenticated'), 'error');
      return;
    }

    // Watch for owner online disconnection to convert game into local game
    const roomsStore = useRooms();
    const { leaveRoom } = roomsStore;
    const { ownerOnline, roomTerminated, isJoiner } = storeToRefs(roomsStore);
    const { autoSave } = useSavedData();

    // Semaphore to prevent multiple downgrades at the same time
    let isDowngrading = false;

    roomWatcher = watch([() => ownerOnline.value, () => roomTerminated.value], async ([online, terminated]) => {
      // Skip if we are the owner or if the owner is still online
      if ((!terminated && online) || !isJoiner.value || isDowngrading) return;

      isDowngrading = true;

      try {
        // Regenerate a new sessionID
        flowState.sessionId = crypto.randomUUID();

        // Leave room and convert game into local game
        await leaveRoom(auth.currentUser?.uid ?? '');

        // Resume autosave
        await autoSave();
      } finally {
        isDowngrading = false;
      }
    });
  };

  const startGame = async () => {
    flowState.isStarted = true;
    flowState.isEnded = false;
    flowState.gameSelectionState = null;
    flowState.isGivenUp = false;
    flowState.missingno = false;
    flowState.sessionId = crypto.randomUUID();
    incrementPlays();

    if (isMobile.value) incrementMobilePlays();
    if (timerState.isLimited) incrementTimeAttackPlays();

    resetInput();
    resetBonus();
    startTypeCycle();
    startGenCycle();
    startSpawn();

    // Start directly on typing mode
    if (typingState.isTypingMode) {
      startTimer();
      addRun();
    }

    await initRoom();

    if (roomState.isActive) incrementMultiplayerPlays();
  };

  const cancelResumeCountdown = () => {
    clearInterval(countdownTimer);
    resumeCountdown.value = 0;
  };

  const pauseGame = () => {
    cancelResumeCountdown();
    flowState.isPaused = true;
    stopTypeCycle();
    stopGenCycle();
    stopVoice();
    pauseSpawn();
    pauseBonus();
  };

  const doResume = () => {
    flowState.isPaused = false;
    startTypeCycle();
    startGenCycle();
    resumeSpawn();
    resumeBonus();
  };

  const resumeGame = () => {
    if (resumeCountdown.value) return;

    // Wait 3 seconds before resuming in typing mode
    if (!typingState.isTypingMode) {
      doResume();
      return;
    }

    resumeCountdown.value = 3;
    countdownTimer = setInterval(() => {
      resumeCountdown.value--;

      if (resumeCountdown.value > 0) return;

      cancelResumeCountdown();
      doResume();
    }, 1000);
  };

  const toggleGame = () => {
    if (flowState.isPaused && !resumeCountdown.value) {
      resumeGame();
    } else {
      pauseGame();
    }
  };

  const endGame = () => {
    const { checkAchievements } = useAchievements();
    const { finishDailyChallengeRecord } = useProfile();

    const doEndGame = () => {
      flowState.isEnded = true;
      flowState.isStarted = false;
      flowState.gameSelectionState = null;
      flowState.isGivenUp = false;

      stopTypeCycle();
      stopGenCycle();
      stopVoice();
      removeAutoSave();
      stopSpawn();

      strategy.value.recordGameEnd();
      finishDailyChallengeRecord('completed');
      checkAchievements();

      playFanfare();
      resetInput();
      destroyRoom();
    };

    if (roomState.isActive) {
      setDialog('deleteRoom', () => doEndGame());
    } else {
      doEndGame();
    }
  };

  const giveUp = () => {
    const { checkAchievements } = useAchievements();
    const { finishDailyChallengeRecord } = useProfile();

    const doGiveUp = () => {
      flowState.isGivenUp = true;

      stopTypeCycle();
      stopGenCycle();
      stopVoice();
      stopSpawn();

      // Typing runs have their own records and must not land on the quiz leaderboards
      if (!typingState.isTypingMode) {
        strategy.value.recordGiveUp();
      }

      finishDailyChallengeRecord('failed');
      incrementGameOvers();
      checkAchievements();

      removeAutoSave();
      showRemaining();
      resetInput();
      destroyRoom();
      playFanfare();
    };

    if (roomState.isActive) {
      setDialog('deleteRoom', () => doGiveUp());
    } else {
      doGiveUp();
    }
  };

  const setGameSelectionState = (state: GameSelectionState) => {
    flowState.gameSelectionState = state;
    resetInput();
  };

  const setChallengeMode = (mode: ChallengeMode) => {
    flowState.challengeMode = mode;
    flowState.dailyChallengeDate = null;
  };

  const resetFlowState = () => {
    flowState.isEnded = false;
    flowState.isGivenUp = false;
    flowState.isPaused = false;
    flowState.isStarted = false;
  };

  const setFlowState = (state: Partial<GameFlowState>) => {
    Object.assign(flowState, state);
  };

  const toggleSettings = () => {
    flowState.isSettingsOpen = !flowState.isSettingsOpen;
  };

  const toggleMissingno = (missingno: boolean) => {
    flowState.missingno = missingno;
    playMissingno();
    toggledMissingno();
  };

  const toggleCheat = () => {
    toggledCheat();
  };

  const isInGame = computed(() => {
    if (flowState.isEnded || flowState.isGivenUp || flowState.isPaused) return false;
    return flowState.isStarted;
  });

  const isChallengeMode = computed(() => {
    return flowState.challengeMode === 'challenge';
  });

  return {
    endGame,
    flowState,
    giveUp,
    isChallengeMode,
    isInGame,
    pauseGame,
    resetFlowState,
    resumeCountdown,
    resumeGame,
    setChallengeMode,
    setFlowState,
    setGameSelectionState,
    startGame,
    toggleCheat,
    toggleGame,
    toggleMissingno,
    toggleSettings,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useGameFlow, import.meta.hot));
}
