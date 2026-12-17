<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';

import { useBonus } from '@/stores/useBonus.ts';

const props = defineProps<{ target?: Element | null }>();

const { bonusState } = useBonus();
const bonusShown = ref(false);
const scoreDelta = ref(0);

const position = ref<{
  left: string;
  top: string;
}>();

watch(
  () => bonusState.score,
  async (newScore, oldScore) => {
    bonusShown.value = true;
    scoreDelta.value = newScore - oldScore;

    // The target may only be set later in the same update
    await nextTick();

    if (props.target) {
      const { left, top } = props.target.getBoundingClientRect();
      position.value = {
        left: `${left}px`,
        top: `${top}px`,
      };
    }

    setTimeout(() => {
      bonusShown.value = false;
      scoreDelta.value = 0;
    }, 1000);
  },
);
</script>

<template>
  <div
    class="bonus"
    :style="position"
    v-if="bonusShown"
  >
    {{ `+${scoreDelta}` }}
  </div>
</template>

<style scoped>
@keyframes score-fade {
  0% {
    opacity: 1;
    translate: 0 0;
    scale: 1;
  }
  100% {
    opacity: 0;
    translate: 0 -20px;
    scale: 2;
  }
}

.bonus {
  position: absolute;
  top: anchor(--score bottom);
  left: anchor(--score left);
  font-size: 1.2em;
  font-weight: bold;
  animation: score-fade 1s ease-in-out forwards;

  color: greenyellow;
  text-shadow:
    0 0 6px rgba(0, 0, 0, 0.8),
    0 1px 2px rgba(0, 0, 0, 0.9);
}
</style>
