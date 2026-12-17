import { useWindowSize } from '@vueuse/core';
import { reactive, onUnmounted } from 'vue';

import { WalkingDirection, type Point } from '@/types.ts';
import { randomBetween } from '@/utils/utils.ts';

type CrossingSpriteState = {
  position: Point;
  direction: WalkingDirection;
  isMoving: boolean;
  isEscaping: boolean;
  legDuration: number;
};

type CrossingOptions = {
  margin?: number;
  onEscape?: () => void;
};

const ESCAPE_WARNING_MS = 3000;

const getCrossingDurationMs = () => {
  return randomBetween(10_000, 20_000);
};

export const useCrossingSprite = ({ margin = 0, onEscape }: CrossingOptions = {}) => {
  const crossingState = reactive<CrossingSpriteState>({
    direction: WalkingDirection.Right,
    isEscaping: false,
    isMoving: false,
    legDuration: 0,
    position: { x: 0, y: 0 },
  });

  let timer: ReturnType<typeof setTimeout>;
  let warningTimer: ReturnType<typeof setTimeout>;

  const { height, width } = useWindowSize();

  let legDurationMs = 0;
  let legStartedAt = 0;
  let legFromX = 0;

  // The sprite has fully left the screen once its left edge reaches the viewport edge
  const exitX = () => {
    return width.value;
  };

  const walk = () => {
    legFromX = crossingState.position.x;
    legStartedAt = performance.now();

    crossingState.isMoving = true;
    crossingState.position = {
      x: exitX(),
      y: crossingState.position.y,
    };
    crossingState.legDuration = legDurationMs;

    warningTimer = setTimeout(
      () => {
        crossingState.isEscaping = true;
      },
      Math.max(0, legDurationMs - ESCAPE_WARNING_MS),
    );

    timer = setTimeout(() => {
      crossingState.isMoving = false;
      legDurationMs = 0;
      onEscape?.();
    }, legDurationMs);
  };

  const stopCrossing = () => {
    clearTimeout(timer);
    clearTimeout(warningTimer);
    crossingState.isEscaping = false;
    crossingState.isMoving = false;
  };

  const startCrossing = () => {
    stopCrossing();

    legDurationMs = getCrossingDurationMs();
    crossingState.legDuration = 0;
    crossingState.position = {
      x: -margin,
      y: randomBetween(margin, Math.max(margin, height.value - margin)),
    };

    // Wait for the start position to be painted, otherwise the transition begins from the initial (0, 0)
    requestAnimationFrame(() => requestAnimationFrame(walk));
  };

  // Freezes the sprite where it currently is, assuming a constant speed along the leg.
  const pauseCrossing = () => {
    if (!crossingState.isMoving) return;

    const elapsedMs = Math.min(performance.now() - legStartedAt, legDurationMs);
    const progress = elapsedMs / legDurationMs;

    stopCrossing();
    legDurationMs -= elapsedMs;

    crossingState.legDuration = 0;
    crossingState.position = {
      x: legFromX + (exitX() - legFromX) * progress,
      y: crossingState.position.y,
    };
  };

  const resumeCrossing = () => {
    if (crossingState.isMoving || legDurationMs <= 0) return;

    requestAnimationFrame(walk);
  };

  onUnmounted(stopCrossing);

  return {
    crossingState,
    pauseCrossing,
    resumeCrossing,
    startCrossing,
    stopCrossing,
  };
};
