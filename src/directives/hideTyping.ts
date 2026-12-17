import { type Directive, watchEffect } from 'vue';

import { useTypingSurvival } from '@/stores/useTypingSurvival.ts';

export type HideTypingDirective = Directive<HTMLElement, null>;

declare module 'vue' {
  export interface GlobalDirectives {
    vHideTyping: HideTypingDirective;
  }
}

/** Hides the element while Typing Survival mode is active. */
export default {
  mounted(el: HTMLElement) {
    const { typingState } = useTypingSurvival();

    (el as any)._hideTypingWatcher = watchEffect(() => {
      el.style.display = typingState.isTypingMode ? 'none' : '';
    });
  },

  unmounted(el: HTMLElement) {
    (el as any)._hideTypingWatcher?.();
    delete (el as any)._hideTypingWatcher;
  },
} satisfies HideTypingDirective;
