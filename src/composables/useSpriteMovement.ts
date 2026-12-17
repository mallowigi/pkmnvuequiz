import { useCrossingSprite } from '@/composables/useCrossingSprite.ts';
import { useWanderingSprite } from '@/composables/useWanderingSprite.ts';
import type { WalkingDirection, Point } from '@/types.ts';

export type MovementMode = 'wander' | 'cross';

type MovementOptions = {
  margin: number;
  onEscape: () => void;
};

export type SpriteMovement = {
  state: {
    position: Point;
    direction: WalkingDirection;
    isMoving: boolean;
    isEscaping?: boolean;
    legDuration: number;
  };
  start: () => void;
  pause: () => void;
  resume: () => void;
};

/** Each mode moves a sprite differently, but exposes the same interface to the sprite component. */
const strategies: Record<MovementMode, (options: MovementOptions) => SpriteMovement> = {
  cross: ({ margin, onEscape }) => {
    const { crossingState, startCrossing, pauseCrossing, resumeCrossing } = useCrossingSprite({ margin, onEscape });

    return {
      pause: pauseCrossing,
      resume: resumeCrossing,
      start: startCrossing,
      state: crossingState,
    };
  },
  wander: ({ margin }) => {
    const { wanderingState, startWandering, stopWandering, resumeWandering } = useWanderingSprite({ margin });

    return {
      pause: stopWandering,
      resume: resumeWandering,
      start: startWandering,
      state: wanderingState,
    };
  },
};

export const useSpriteMovement = (mode: MovementMode, options: MovementOptions): SpriteMovement => {
  return strategies[mode](options);
};
