/** 022 V26-55 — the restaurant drawn as a topic place of the shared 3D story engine (V26-61). */
import { FRIEND_NEAR, RESTAURANT_ROOM, type RoomCharacter, SEATS } from '@sat/shared';
import {
  BUS_WAITERS,
  NPC_FIGURES,
  WALL_H,
  buildOutside,
  buildRoom,
  dishGroups,
  propsFor,
  wallSigns,
} from './restaurant-art';
import type { PlaceArt } from './story-place';

export const RESTAURANT_ART: PlaceArt = {
  room: RESTAURANT_ROOM,
  wallH: WALL_H,
  figures: NPC_FIGURES,
  walkers: ['you', 'friend', 'waiter'],
  sitters: ['you', 'friend', 'guest1', 'guest2', 'guest3', 'guest4'],
  crowd: ['guest1', 'guest2', 'guest3', 'guest4'],
  hidden: [],
  fixed: ['chef', 'cashier'],
  companion: 'friend',
  friendNear: FRIEND_NEAR,
  seats: { table: { you: SEATS.you, friend: SEATS.friend } },
  movers: ['waiter', 'you', 'friend'],
  build(b) {
    buildRoom(b);
    buildOutside(b);
  },
  signs: wallSigns,
  propGroups: (material) => dishGroups(material),
  characterProps(who, material) {
    const p = propsFor(who as RoomCharacter, material);
    return { group: p.group, held: p.box ? { box: p.box } : undefined, pan: p.pan };
  },
  extras: BUS_WAITERS,
  timing(move, who) {
    if (move === 'chefCooks') return { wait: 1400 };
    if (move === 'leadToTable' && who !== 'waiter') return { delay: 0.35 };
    return {};
  },
};
