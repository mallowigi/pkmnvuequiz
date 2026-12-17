<script setup lang="ts">
import HeartIcon from '@/components/common/icons/HeartIcon.vue';
import { useGameFlow } from '@/stores/useGameFlow.ts';
import { MAX_LIVES, useTypingSurvival } from '@/stores/useTypingSurvival.ts';

const { flowState } = useGameFlow();
const { typingState } = useTypingSurvival();
</script>

<template>
  <div
    v-if="typingState.isTypingMode && flowState.isStarted"
    class="box rad-bl-tr"
  >
    <span
      v-for="life in MAX_LIVES"
      :key="life"
      class="slot"
    >
      <HeartIcon
        class="heart"
        :filled="life <= typingState.lives"
      />
      <HeartIcon
        v-if="life > typingState.lives"
        class="heart ghost"
      />
    </span>
  </div>
</template>

<style scoped>
.box {
  background: var(--type-bg-color, var(--primary));
  min-height: 30px;
  padding: 10px 18px;

  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4px;
}

.slot {
  position: relative;
  display: flex;
}

.heart {
  color: deeppink;
}

.ghost {
  position: absolute;
  inset: 0;
  pointer-events: none;
  animation: heart-lost 1s ease-in-out forwards;
}

@keyframes heart-lost {
  to {
    opacity: 0;
    translate: 0 -20px;
    scale: 2;
  }
}
</style>
