import type { DocumentData } from 'firebase/firestore';
import type { z } from 'zod';

import { attackProgressSchema } from '@/schemas/attackProgress.schema.ts';
import type {
  challengeModeSchema,
  gameModeSchema,
  gameSelectionStateSchema,
  generationSchema,
  languageSchema,
  modeSchema,
  regionBoxSchema,
  specialTypeSchema,
  typeSchema,
} from '@/schemas/enums.schema.ts';
import { pokemonProgressSchema } from '@/schemas/pokemonProgress.schema.ts';
import type {
  eventSnapshotSchema,
  ownerStateSchema,
  roomEnvelopeSchema,
  roomEventSchema,
} from '@/schemas/room.schema.ts';
import {
  saveDataBaseSchema,
  saveDataSchema,
  settingsSchema,
  stateSchema,
  touchesSchema,
} from '@/schemas/saveData.schema.ts';
import type { timerStateSchema } from '@/schemas/timer.schema.ts';

export type Rectangle = { x: number; y: number; width: number; height: number };
export type Point = { x: number; y: number };

export type AlertDialogOptions = {
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  confirmClass?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
};

export type Dialog =
  | 'alert'
  | 'attackArtwork'
  | 'changeName'
  | 'chaos'
  | 'giveup'
  | 'leaderboards'
  | 'loadSave'
  | 'login'
  | 'normal'
  | 'order'
  | 'reset'
  | 'settings'
  | 'shadows'
  | 'shinyDex'
  | 'challenges'
  | 'achievements'
  | 'switchQuiz'
  | 'timer'
  | 'userProfile'
  | 'visualSettings'
  | 'createRoom'
  | 'deleteRoom';

export type GameMode = z.infer<typeof gameModeSchema>;

export type GameModeInfo = {
  id: GameMode;
  name: string;
};

export type Mode = z.infer<typeof modeSchema>;

export type ModeInfo = {
  id: Mode;
  name: string;
};

export type RegionBox = z.infer<typeof regionBoxSchema>;

export type RegionBoxInfo = {
  id: RegionBox;
  name: string;
};

export type Type = z.infer<typeof typeSchema>;

export type TypeInfo = {
  bgColor: string;
  buttonColor: string;
  darkBgColor: string;
  fgColor: string;
  icon: string;
  id: Type;
  index: number;
  inlineColor: string;
  lightBgColor: string;
  lightFgColor: string;
  name: string;
  symbol: string;
};

export type SpecialType = z.infer<typeof specialTypeSchema>;

export type SpecialTypeInfo = Omit<TypeInfo, 'id'> & {
  id: SpecialType;
};

export type MegaType = 'mega' | 'gmax';

export type MegaTypeInfo = Omit<TypeInfo, 'id'> & {
  id: MegaType;
};

export type MoveTypeInfo = Omit<TypeInfo, 'id'> & {
  id: 'movetype';
};

export type Gen = z.infer<typeof generationSchema>;

export type GenerationInfo = {
  boxes: RegionBox[];
  color: string;
  id: Gen;
  name: string;
  sprites: string[];
};

export type Language = z.infer<typeof languageSchema>;

export type LanguageInfo = {
  id: Language;
  index: number;
  name: string;
  symbol: string;
};

export type PokemonInfo = {
  baseName: string;
  box: RegionBox;
  dexNum: number;
  id: string;
  primaryType: Type;
  secondaryType: Type | null;
  specialType?: SpecialType;
  megaType?: MegaType;
  sprites?: string[];
};

export type FinishedGames = {
  full: number;
  chaos: number;
  normal: number;
  order: number;
  gen: Record<Gen, number>;
  special: number;
  mega: number;
  types: Record<Type, number>;
  noShadows: number;
  noCries: number;
  typeShuffle: number;
  boxShuffle: number;
  challenge: number;
  bestFullTime: number;
};

export type Profile = {
  finishedGames: FinishedGames;
  settings: Settings;
  shinyDex: Record<string, boolean>;
  achievements: Record<string, number>;
  dailyChallenges: Record<string, DailyChallengeRecord>;
};

export type Bonus = {
  bonus: number;
  score: number;
  spellCheckerTriggered: boolean;
};

export type Skips = {
  skipScore: number;
  skips: number;
};

export type State = z.infer<typeof stateSchema>;

export type Settings = z.infer<typeof settingsSchema>;

export type PokemonStatus = {
  isFound: boolean;
  isShadowed: boolean;
  isShiny: boolean;
  isMissed: boolean;
  lastFoundAt: number | null;
  lastShadowedAt: number | null;
};

export type PokemonProgressState = {
  lastIndex: number | null;
  lastPokemon: PokemonInfo | null;
  currentPokemon: PokemonInfo | null;
  pokemonStatuses: Map<string, PokemonStatus>;
  shinyRate: number;
};

export type TimerState = z.infer<typeof timerStateSchema>;

export type ChallengeMode = z.infer<typeof challengeModeSchema>;

export type GameSelectionState = z.infer<typeof gameSelectionStateSchema>;

export type DailyChallenge = {
  date: string;
  version: number;
  gameMode: Exclude<GameMode, 'movetype'>;
  gens: Gen[];
  types: Type[];
  mode: Mode;
  withBoxShuffle: boolean;
  withTypeShuffle: boolean;
  timer: {
    isLimited: boolean;
    minutes: number;
  };
};

export type DailyChallengeRecord = {
  challenge: DailyChallenge;
  // Attempted: started at least once, retries allowed until the Challenge Day is Completed
  status: 'attempted' | 'completed';
  startedAt: number;
  elapsed?: number;
  score?: number;
  shadows?: number;
};

// Shown in the Challenges history: Failed and Missed are derived, open is today not yet Completed
export type DailyChallengeStatus = 'completed' | 'failed' | 'missed' | 'open';

export type GameFlowState = {
  gameSelectionState: GameSelectionState;
  challengeMode: ChallengeMode;
  sessionId: string | null;
  isEnded: boolean;
  isGivenUp: boolean;
  isPaused: boolean;
  isSettingsOpen: boolean;
  isStarted: boolean;
  missingno: boolean;
  dailyChallengeDate: string | null;
};

export type Translations = {
  cn: string;
  de: string;
  en: string;
  es: string;
  fr: string;
  it: string;
  ja: string;
  ko: string;
  zh: string;
};

// region Help
export type HelpSection = {
  id: string;
  title: string;
  description?: string;
  subsections?: HelpSubsection[];
  image?: string;
};

export type HelpSubsection = {
  id: string;
  title: string;
  description: string;
  listItems?: string[];
  image?: string;
  tips?: string[];
};
// endregion

export type PkmnData = {
  error: unknown;
  isLoaded: boolean;
  namings: Record<string, string> | null;
  pokemon: PokemonInfo[] | null;
  shinies: Record<string, string> | null;
  silhouettes: Record<string, string> | null;
  spriteCycles: Record<string, string[]> | null;
  sprites: Record<string, string> | null;
  suffixNamings: Record<string, string> | null;
  translations: Record<string, Translations> | null;
};

//region Achievements
export type AchievementRank = 'bronze' | 'silver' | 'gold' | 'platinum';

export type AchievementCategory = 'total' | 'game' | 'timer' | 'misc' | 'pokemon' | 'counters' | 'typing';

export type AchievementCondition = {
  tier: number;
  isSatisfied: () => boolean;
};

export type Achievement = {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  category: AchievementCategory;
  conditions: AchievementCondition[];
  readonly progress?: number;
  readonly nextStep?: number;
  readonly priority: number;
  getTierInfo: (tier: number) => AchievementTierInfo;
};

export type AchievementTierInfo = {
  readonly name: string;
  readonly description: string;
};

type AchievementThreshold = {
  readonly val: number;
  readonly rank: AchievementRank;
  readonly nextTitle: string;
  readonly description: string;
};

export type AchievementConfig = {
  readonly id: string;
  readonly category: AchievementCategory;
  readonly lastTitle: string;
  readonly lastDescription: string;
  readonly getValue: () => number;
  readonly priority: number;
  readonly thresholds: AchievementThreshold[];
};
//endregion

//region Saved Data
export type PokemonProgress = z.infer<typeof pokemonProgressSchema>;
export type AttackProgress = z.infer<typeof attackProgressSchema>;
export type Touches = z.infer<typeof touchesSchema>;

export type SaveData = z.infer<typeof saveDataSchema>;

export type SaveDataBase = z.infer<typeof saveDataBaseSchema>;

export type MessageType = 'success' | 'error' | 'info' | 'warning';

export type Message = {
  id: number;
  text: string;
  type: MessageType;
};

export type UserRecord = DocumentData &
  SaveData & {
    id?: string;
    hasGivenUp: boolean;
    isMultiplayer: boolean;
    numShadows: number;
  };

/** A single cloud save slot, ready to display in the load-from-cloud picker. */
export type CloudSaveSlot = {
  sessionId: string;
  gameMode: GameMode;
  summary: string;
  score: number;
  elapsed: number;
  updatedAt: number;
  isCurrent: boolean;
};
//endregion

export const availableLanguages = ['en', 'cn', 'de', 'es', 'fr', 'it', 'jp', 'ko', 'pt', 'ru', 'zh'];

//region Leaderboards
export type TopTrainer = UserRecord & {
  id: string;
};

export type LeaderboardsProps = {
  gameMode?: GameMode | null;
  gen?: Gen | null;
  limit?: number;
  mode?: Mode | null;
  type?: Type | null;
  uid?: string | null;
  caption?: string;
};
//endregion

//region Pokemon Info
export type AbilityInfo = {
  effect: string;
  name: string;
  url: string;
};

export type PokemonDetails = PokemonInfo & {
  artwork: string;
  height: number;
  weight: number;
  catchRate: number;
  description: string;
  species: string;
  abilities: AbilityInfo[];
  genderRatio:
    | {
        male: number;
        female: number;
      }
    | 'genderless';
  stats: {
    atk: number;
    def: number;
    hp: number;
    spAtk: number;
    spDef: number;
    speed: number;
  };
};
//endregion

//region Multiplayer
export type OwnerState = z.infer<typeof ownerStateSchema>;

export type RoomEnvelope = z.infer<typeof roomEnvelopeSchema>;

export type UserSnapshot = {
  updatedAt: object;
  username: string;
};

export type MessageSnapshot = {
  timestamp: object;
  senderId: string;
  message: string;
};

export type RoomEvent = z.infer<typeof roomEventSchema>;

export type EventSnapshot = z.infer<typeof eventSnapshotSchema>;

export interface RoomInfo {
  id: string;
  name: string;
  userCount: number;
  createdAt: number | null;
  isStale: boolean;
}

export type RoomOwnerOutcome = 'created' | 'occupied' | 'failed' | 'alreadyOwner';

export type RoomConnectionOutcome = 'created' | 'joined' | 'resumed' | 'invalid' | 'failed';
//endregion

//region AttackDex
export type MoveType = 'zmove' | 'max' | 'gmax';

export type DamageCategory = 'physical' | 'special' | 'status' | 'variable';

export type DamageCategoryInfo = {
  id: DamageCategory;
  name: string;
  color: string;
  fgColor: string;
};

export type AttackDexGame =
  | {
      kind: 'gen';
      gens: Gen[];
    }
  | {
      kind: 'types';
      types: Type[];
    }
  | {
      kind: 'movetype';
    }
  | {
      kind: 'full';
    };

export type AttackDexSessionOptions = {
  challengeMode: ChallengeMode;
  selection: AttackDexGame;
};

export type Attack =
  | {
      accuracy: number | null;
      box: RegionBox;
      category: DamageCategory;
      id: string;
      name: string;
      power: number | null;
      pp: number | null;
      scope: 'standard';
      type: Type;
    }
  | {
      accuracy: number | null;
      box: RegionBox;
      category: DamageCategory;
      id: string;
      moveType: MoveType;
      name: string;
      power: number | null;
      pp: number | null;
      scope: 'special';
      type: Type;
    };

export type AttackStatus = {
  isFound: boolean;
  isMissed: boolean;
  isShadowed: boolean;
  lastFoundAt: number | null;
  lastShadowedAt: number | null;
};

export type AttackDetails = Attack & {
  description: string;
  effect: string;
  artwork: string;
};

export type AttackDexData = {
  error: unknown;
  isLoaded: boolean;
  attacks: Attack[] | null;
  translations: Record<string, Translations> | null;
};
//endregion

// region Animation
export enum WalkingDirection {
  Down = 0,
  DownRight = 1,
  Right = 2,
  UpRight = 3,
  Up = 4,
  UpLeft = 5,
  Left = 6,
  DownLeft,
}

// Taken from AnimData.xml
export type WanderingAnimation = {
  frameWidth: number;
  frameHeight: number;
  durations: number[]; // ticks
  shiny?: boolean;
};
// endregion
