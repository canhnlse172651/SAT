/**
 * 022 V26-61 — how a topic's place is drawn in 3D on S31: its static art, the figures and held props of its characters,
 * which of them walk, sit or never move, where the HV sits, the props toggled by the story state and the timing of its
 * scripted moves. The plan and the move rules are the shared `StoryRoom`; this is the picture. Loaded only by the lazy
 * 3D chunk (`story-scene.ts`).
 */
import type { DrawableFigure, RoomSpot, StoryRoom } from '@sat/shared';
import type { Group, Material, Mesh } from 'three';
import type { Builder } from '../village/city-art';

export interface CharacterProps {
  group: Group;
  /** Props this character holds, shown while the story state lists them (the waiter's box…). */
  held?: Readonly<Record<string, Group>>;
  /** Bobs while the character is cooking. */
  pan?: Group;
}

export interface PlaceArt {
  room: StoryRoom;
  /** Height of the back wall (the camera keeps it in view). */
  wallH: number;
  /** Figures of everyone but `you`. */
  figures: Readonly<Record<string, DrawableFigure>>;
  /** Characters that walk (they get a run pose). */
  walkers: readonly string[];
  /** Characters that can sit. */
  sitters: readonly string[];
  /** Background people drawn with less detail. */
  crowd: readonly string[];
  /** Characters not drawn (a caller "standing" on the phone: only the bubble and the name show). */
  hidden: readonly string[];
  /** Characters that never leave their place (not obstacles for walks). */
  fixed: readonly string[];
  /** The companion who follows the HV, if the topic has one. */
  companion: string | null;
  /** Where the companion stands at each meet point. */
  friendNear: Readonly<Record<string, RoomSpot>>;
  /** Meet points where the HV (and the companion) sit instead of standing. */
  seats: Readonly<Record<string, { you: RoomSpot; friend?: RoomSpot }>>;
  /** Characters whose pose / heading follow the state after a scripted move. */
  movers: readonly string[];
  build(b: Builder): void;
  signs(font: string): { meshes: Mesh[]; dispose: () => void };
  /** Props of the place shown while the story state lists them (dishes…). */
  propGroups(material: (key: string) => Material): Record<string, Group>;
  characterProps(who: string, material: (key: string) => Material): CharacterProps;
  /** Decorative people outside the story (never obstacles, never spoken to). */
  extras: readonly { x: number; z: number; heading: number; figure: DrawableFigure }[];
  /**
   * `wait`: ms a move without walks lasts; `delay`: s before `who` starts walking in it; `fade`: the place dims and comes
   * back during `wait` (a lift ride, a time jump).
   */
  timing(move: string, who: string | null): { wait?: number; delay?: number; fade?: boolean };
}
