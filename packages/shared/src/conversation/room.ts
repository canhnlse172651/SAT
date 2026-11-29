/**
 * Module 022 V26-55 — the dining room of S31 (spec §7 "Phòng ăn", "Điểm gặp", "Nhân vật trong nhà hàng"): its plan,
 * the walkable floor, a small path finder (AC-16.3, AC-16.4) and where everyone and every dish is after each finished
 * stage (AC-14.3, AC-14.4). Units are the city's (`city.ts`): a standing chibi is `METRE` tall. x to the right, z towards
 * the camera (the front wall with the door); heading 0 = facing +z, `atan2(dx, dz)` like `positionAt`.
 */
import {
  type Placement,
  type RoomBox,
  type RoomDisc,
  type RoomGrid,
  type RoomPoint,
  type RoomSpot,
  type RoomState,
  type StoryRoom,
  buildGrid,
  face,
  place,
  placeAt,
  spot,
} from './place.js';
import { HOTEL_ROOM } from './room-hotel.js';
import type { MeetId, StoryMove, StoryScript } from './story.js';

/** Outer walls; the floor is inside `ROOM_INNER`. */
/** 18 × 10 (owner 2026-11-27: wider than the first 14 × 10). */
export const ROOM: RoomBox = { x0: -9, x1: 9, z0: -5, z1: 5 };
export const ROOM_INNER: RoomBox = { x0: -8.8, x1: 8.8, z0: -4.8, z1: 4.8 };
/** The door in the front wall (z = ROOM.z1). */
export const ROOM_DOOR = { x: 3.3, half: 0.8 } as const;
/** Walking speed in the room: door → kitchen counter takes ~3 s (AC-16.4: 2 – 5 s). */
export const ROOM_WALK_SPEED = 2.6;

export const KITCHEN_COUNTER: RoomBox = { x0: -3.6, x1: 3.6, z0: -3.6, z1: -3.0 };
/** The open kitchen behind its counter (not walkable for the HV — §7 "Sàn đi được"). */
export const KITCHEN_ZONE: RoomBox = { x0: -9, x1: 9, z0: -5, z1: -3.0 };
export const CASHIER_COUNTER: RoomBox = { x0: 7.0, x1: 7.6, z0: 1.4, z1: 3.4 };
const CASHIER_ZONE: RoomBox = { x0: 7.0, x1: 9, z0: 1.0, z1: 3.8 };

export interface RoomTable extends RoomPoint {
  id: string;
  yours: boolean;
  /** Guests eating at it (left chair first). */
  guests: 0 | 1 | 2;
}
export const TABLE_HALF = 0.55;
export const CHAIR_HALF = 0.23;
/** Chairs stand left and right of a table (`x ∓ CHAIR_DX`), facing it. */
export const CHAIR_DX = 0.85;

/** Six tables in two rows; yours is the middle one of the front row (§7: ≥ 6 tables, ≥ 2 with guests). */
export const ROOM_TABLES: readonly RoomTable[] = [
  { id: 'a', x: -5.6, z: 1.4, yours: false, guests: 1 },
  { id: 'b', x: -1.0, z: 1.4, yours: true, guests: 0 },
  { id: 'c', x: 3.6, z: 1.4, yours: false, guests: 0 },
  { id: 'd', x: -5.6, z: -1.2, yours: false, guests: 2 },
  { id: 'e', x: -1.0, z: -1.2, yours: false, guests: 0 },
  { id: 'f', x: 3.6, z: -1.2, yours: false, guests: 1 },
];
const YOURS = ROOM_TABLES[1] as RoomTable;

export const SEATS = {
  you: spot(YOURS.x - CHAIR_DX, YOURS.z, Math.PI / 2),
  friend: spot(YOURS.x + CHAIR_DX, YOURS.z, -Math.PI / 2),
} as const;

const CHEF = spot(0, -4.2, 0);
const CASHIER = spot(8.2, 2.4, -Math.PI / 2);
const WAITER_DOOR: RoomPoint = { x: 2.2, z: 3.7 };
const DOOR_MEET: RoomPoint = { x: 3.3, z: 4.1 };

/** §7 "Điểm gặp": where the HV stands (or, at the table, gets up from) to talk; facing the stage's speaker. */
export const MEETS: Readonly<Record<MeetId, RoomSpot>> = {
  door: spot(DOOR_MEET.x, DOOR_MEET.z, face(DOOR_MEET, WAITER_DOOR)),
  table: spot(SEATS.you.x, YOURS.z + 0.95, Math.PI),
  kitchen: spot(0, -2.4, Math.PI),
  cashier: spot(6.3, 2.4, Math.PI / 2),
};

/** Where the companion stands next to the HV at each meet point (≤ 1.5 m — AC-15.4). */
export const FRIEND_NEAR: Readonly<Record<MeetId, RoomSpot>> = {
  door: spot(4.15, 3.75, Math.PI),
  table: spot(SEATS.friend.x, YOURS.z + 0.95, Math.PI),
  kitchen: spot(-0.95, -2.45, Math.PI),
  cashier: spot(6.0, 3.45, Math.PI / 2),
};

/** The waiter's places in the scripted moves. */
export const WAITER_SPOTS = {
  door: spot(WAITER_DOOR.x, WAITER_DOOR.z, face(WAITER_DOOR, DOOR_MEET)),
  /** In the aisle at your table, facing it. */
  table: spot(YOURS.x, YOURS.z + 1.05, Math.PI),
  /** At the kitchen counter, picking up the dishes. */
  pickup: spot(1.8, -2.45, Math.PI),
  /** Waiting near the kitchen counter (§7 "đứng chờ gần quầy bếp"). */
  wait: spot(3.95, -2.4, -Math.PI / 2),
} as const;

/* ---------- walkable floor ---------- */

const chairBoxes = (t: RoomTable): RoomBox[] =>
  [-1, 1].map((s) => ({
    x0: t.x + s * CHAIR_DX - CHAIR_HALF,
    x1: t.x + s * CHAIR_DX + CHAIR_HALF,
    z0: t.z - CHAIR_HALF,
    z1: t.z + CHAIR_HALF,
  }));

/** Every piece of furniture the HV cannot walk through (§7 "Sàn đi được"). */
export const ROOM_BLOCKERS: readonly RoomBox[] = [
  KITCHEN_ZONE,
  CASHIER_ZONE,
  ...ROOM_TABLES.flatMap((t) => [
    { x0: t.x - TABLE_HALF, x1: t.x + TABLE_HALF, z0: t.z - TABLE_HALF, z1: t.z + TABLE_HALF },
    ...chairBoxes(t),
  ]),
];

/** The restaurant's walkable floor, with `extra` discs (other characters) as obstacles too (AC-16.4). */
export function buildRoomGrid(extra: readonly RoomDisc[] = []): RoomGrid {
  return buildGrid(RESTAURANT_ROOM, extra);
}

/* ---------- who is where (AC-14.3, AC-14.4, §7 "Đoạn nối") ---------- */

export const ROOM_CHARACTERS = [
  'you',
  'friend',
  'waiter',
  'chef',
  'cashier',
  'guest1',
  'guest2',
  'guest3',
  'guest4',
] as const;
export type RoomCharacter = (typeof ROOM_CHARACTERS)[number];
export type Dish =
  'beefNoodles' | 'dumplings' | 'juice' | 'tomatoNoodles' | 'rice' | 'chopsticks' | 'emptyBowls';

const guestSeat = (t: RoomTable, side: -1 | 1): Placement =>
  place(spot(t.x + side * CHAIR_DX, t.z, side < 0 ? Math.PI / 2 : -Math.PI / 2), 'sit');
const tableOf = (id: string) => ROOM_TABLES.find((t) => t.id === id) as RoomTable;

/** The start of every run: you and your friend just inside the door, the staff at their places (AC-14.3). */
/** Who is where in the restaurant. */
export type RestaurantState = RoomState<RoomCharacter>;

export function roomStart(): RestaurantState {
  return {
    at: {
      you: place(MEETS.door),
      friend: place(FRIEND_NEAR.door),
      waiter: place(WAITER_SPOTS.door),
      chef: place(CHEF, 'cook'),
      cashier: place(CASHIER),
      guest1: guestSeat(tableOf('a'), -1),
      guest2: guestSeat(tableOf('d'), -1),
      guest3: guestSeat(tableOf('d'), 1),
      guest4: guestSeat(tableOf('f'), -1),
    },
    props: [],
  };
}

/** Where the walking characters of a scripted move go (the scene walks them; AC-16.6). */
export function moveWalks(move: StoryMove): { who: RoomCharacter; to: RoomSpot }[] {
  switch (move) {
    case 'leadToTable':
      return [
        { who: 'waiter', to: WAITER_SPOTS.table },
        { who: 'you', to: MEETS.table },
        { who: 'friend', to: FRIEND_NEAR.table },
      ];
    case 'waiterToTable':
    case 'serveFirst':
    case 'serveSwap':
      return [{ who: 'waiter', to: WAITER_SPOTS.table }];
    case 'waiterToKitchen':
      return [{ who: 'waiter', to: WAITER_SPOTS.pickup }];
    case 'waiterWait':
      return [{ who: 'waiter', to: WAITER_SPOTS.wait }];
    case 'waiterToDoor':
      return [{ who: 'waiter', to: WAITER_SPOTS.door }];
    default:
      return [];
  }
}

/** The room after a scripted move (§7 "Đoạn nối"; stage moves). */
export function applyMove(s: RestaurantState, move: StoryMove): RestaurantState {
  const at: Record<RoomCharacter, Placement> = { ...s.at };
  for (const w of moveWalks(move)) at[w.who] = place(w.to);
  let dishes = s.props.filter((p): p is Dish => p !== 'box');
  let box = s.props.includes('box');
  switch (move) {
    case 'leadToTable':
      at.you = place(SEATS.you, 'sit');
      at.friend = place(SEATS.friend, 'sit');
      break;
    case 'serveFirst':
      dishes = ['beefNoodles', 'dumplings', 'juice'];
      break;
    case 'takeBeefNoodles':
      dishes = dishes.filter((d) => d !== 'beefNoodles');
      break;
    case 'serveSwap':
      dishes = [...dishes, 'tomatoNoodles', 'rice', 'chopsticks'];
      break;
    case 'finishMeal':
      dishes = ['emptyBowls', ...(dishes.includes('dumplings') ? (['dumplings'] as const) : [])];
      break;
    case 'packBox':
      dishes = dishes.filter((d) => d !== 'dumplings');
      box = true;
      break;
    default:
      break;
  }
  return { at, props: box ? [...dishes, 'box'] : dishes };
}

/** The HV (and the companion) at a meet point: seated at the table, else standing facing the speaker. */
export function atMeet(s: RestaurantState, meet: MeetId): RestaurantState {
  if (meet === 'table')
    return {
      ...s,
      at: { ...s.at, you: place(SEATS.you, 'sit'), friend: place(SEATS.friend, 'sit') },
    };
  return { ...s, at: { ...s.at, you: place(MEETS[meet]), friend: place(FRIEND_NEAR[meet]) } };
}

const STAGE_MEETS: readonly MeetId[] = ['door', 'table', 'kitchen', 'cashier', 'door'];

/** The restaurant as a topic place (V26-61: the shared story engine drives every topic through `StoryRoom`). */
export const RESTAURANT_ROOM: StoryRoom = {
  box: ROOM,
  inner: ROOM_INNER,
  door: ROOM_DOOR,
  speed: ROOM_WALK_SPEED,
  blockers: ROOM_BLOCKERS,
  characters: ROOM_CHARACTERS,
  meets: MEETS,
  stageMeets: STAGE_MEETS,
  atAfter: ['door', 'table', 'table', 'kitchen', 'cashier'],
  start: roomStart,
  moveWalks: (move) => moveWalks(move as StoryMove),
  applyMove: (s, move) => applyMove(s as RestaurantState, move as StoryMove),
  atMeet: (s, meet) => atMeet(s as RestaurantState, meet as MeetId),
};

/**
 * The room when a run resumes after `done` finished stages (AC-14.4): the HV at the meet point of the last finished
 * stage, everything else as the interlude after it left it.
 */
export function sceneAt(script: StoryScript, done: number): RestaurantState {
  return placeAt(RESTAURANT_ROOM, script, done) as RestaurantState;
}

/** The places of the story topics (V26-61: added one topic at a time). */
export const STORY_ROOMS: Readonly<Partial<Record<string, StoryRoom>>> = {
  'nha-hang': RESTAURANT_ROOM,
  'khach-san': HOTEL_ROOM,
};

export function storyRoom(topic: string): StoryRoom | undefined {
  return STORY_ROOMS[topic];
}
