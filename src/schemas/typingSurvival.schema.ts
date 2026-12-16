import { z } from 'zod';

export const typingSurvivalSchema = z.object({
  isTypingMode: z.boolean().default(false),
});
