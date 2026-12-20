<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import FadeTransition from '@/components/common/transitions/FadeTransition.vue';
import AchievementsDialog from '@/components/dialogs/AchievementsDialog.vue';
import AlertDialog from '@/components/dialogs/AlertDialog.vue';
import AttackArtworkDialog from '@/components/dialogs/AttackArtworkDialog.vue';
import ChallengesDialog from '@/components/dialogs/ChallengesDialog.vue';
import ChangeTimerDialog from '@/components/dialogs/ChangeTimerDialog.vue';
import DeleteRoomDialog from '@/components/dialogs/DeleteRoomDialog.vue';
import GiveUpDialog from '@/components/dialogs/GiveUpDialog.vue';
import LeaderBoardsDialog from '@/components/dialogs/LeaderBoardsDialog.vue';
import LoadSaveDialog from '@/components/dialogs/LoadSaveDialog.vue';
import LoginDialog from '@/components/dialogs/LoginDialog.vue';
import ModeDialog from '@/components/dialogs/ModeDialog.vue';
import ResetDialog from '@/components/dialogs/ResetDialog.vue';
import ShadowsDialog from '@/components/dialogs/ShadowsDialog.vue';
import ShinyDexDialog from '@/components/dialogs/ShinyDexDialog.vue';
import SwitchQuizDialog from '@/components/dialogs/SwitchQuizDialog.vue';
import UserProfileDialog from '@/components/dialogs/UserProfileDialog.vue';
import VisualSettingsDialog from '@/components/dialogs/VisualSettingsDialog.vue';
import MultiplayerSetup from '@/components/start/multiplayer/MultiplayerSetup.vue';
import { useAlerts } from '@/stores/useAlerts.ts';
import { useDialogs } from '@/stores/useDialogs';

const { dialogs } = useDialogs();
const { alertState } = useAlerts();
const { t } = useI18n();
</script>

<template>
  <FadeTransition>
    <AlertDialog v-if="alertState.shown" />

    <ModeDialog
      mode="chaos"
      :caption="t('modeDialog.chaosCaption')"
      v-if="dialogs.dialog === 'chaos'"
    />

    <ModeDialog
      mode="order"
      :caption="t('modeDialog.orderCaption')"
      v-if="dialogs.dialog === 'order'"
    />

    <ModeDialog
      mode="normal"
      :caption="t('modeDialog.normalCaption')"
      v-if="dialogs.dialog === 'normal'"
    />

    <ShadowsDialog v-if="dialogs.dialog === 'shadows'" />

    <SwitchQuizDialog v-if="dialogs.dialog === 'switchQuiz'" />

    <ChangeTimerDialog v-if="dialogs.dialog === 'timer'" />

    <GiveUpDialog v-if="dialogs.dialog === 'giveup'" />

    <ResetDialog v-if="dialogs.dialog === 'reset'" />

    <LeaderBoardsDialog v-if="dialogs.dialog === 'leaderboards'" />

    <LoadSaveDialog v-if="dialogs.dialog === 'loadSave'" />

    <UserProfileDialog v-if="dialogs.dialog === 'userProfile'" />

    <ShinyDexDialog v-if="dialogs.dialog === 'shinyDex'" />

    <ChallengesDialog v-if="dialogs.dialog === 'challenges'" />

    <LoginDialog v-if="dialogs.dialog === 'login'" />

    <VisualSettingsDialog v-if="dialogs.dialog === 'visualSettings'" />

    <MultiplayerSetup v-if="dialogs.dialog === 'createRoom'" />

    <DeleteRoomDialog v-if="dialogs.dialog === 'deleteRoom'" />

    <AttackArtworkDialog v-if="dialogs.dialog === 'attackArtwork'" />

    <AchievementsDialog v-if="dialogs.dialog === 'achievements'" />
  </FadeTransition>
</template>

<style scoped></style>
