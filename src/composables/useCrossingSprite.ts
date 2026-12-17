import { useWindowSize } from '@vueuse/core';
import { reactive, onUnmounted, computed } from 'vue';

import { WalkingDirection, type Point, type Rectangle } from '@/types.ts';
import { randomBetween } from '@/utils/utils.ts';

type CrossingSpriteState = {
  position: Point;
  direction: WalkingDirection;
  isMoving: boolean;
  legDuration: number;
};

const getLegDurationMs = () => {
  return randomBetween(10_000, 20_000);
};

export const useCrossingSprite = ({ margin = 0 }: { speed?: number; margin?: number } = {}) => {
  const crossingState = reactive<CrossingSpriteState>({
    direction: WalkingDirection.Right,
    isMoving: false,
    legDuration: 0,
    position: { x: 0, y: 0 },
  });

  let timer: ReturnType<typeof setTimeout>;

  const { height, width } = useWindowSize();
  // The walkable area is the whole window; being computed, it follows window resizes.
  const rect = computed<Rectangle>(() => ({
    height: height.value,
    width: width.value,
    x: 0,
    y: 0,
  }));

  const walkTo = (target: Point) => {
    const direction = WalkingDirection.Right;
    const legDurationMs = getLegDurationMs();

    crossingState.direction = direction;
    crossingState.isMoving = true;
    crossingState.position = target;
    crossingState.legDuration = legDurationMs;

    // Pause in legDurationMs
    timer = setTimeout(() => {
      crossingState.isMoving = false;
    }, legDurationMs);
  };

  const pickEntrance = (): { from: Point; to: Point } => {
    const { width, height } = rect.value;
    const inset = width + margin;
    const randomY = randomBetween(margin, height - margin);

    switch (Math.floor(Math.random() * 4)) {
      default:
        return {
          from: { x: -margin, y: randomY },
          to: { x: inset, y: randomY },
        };
    }
  };

  const startWandering = () => {
    stopWandering();

    const { from, to } = pickEntrance();
    crossingState.position = from;

    requestAnimationFrame(() => {
      walkTo(to);
    });
  };

  const resumeWandering = () => {
    stopWandering();
  };

  const stopWandering = () => {
    clearTimeout(timer);
    crossingState.isMoving = false;
  };

  onUnmounted(() => {
    stopWandering();
  });

  return {
    crossingState,
    resumeWandering,
    startWandering,
    stopWandering,
  };
};
