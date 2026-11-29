/**
 * Module 022 V26-61 / V26-62 — the hotel of topic 2's story: two areas of one place (spec §7 "Nơi chốn 3D của chủ đề" #2,
 * owner 2026-11-29 V26-62).
 * - The lobby (18 × 10): the glass door in the front wall, the long reception desk "前台" on the left of the back wall, two
 *   lift doors on the right, the guests' table and a luggage trolley; the receptionist behind the desk, guests waiting at the table and
 *   a bellboy by the trolley. Stages 1 (check in) and 5 (check out) are at the desk.
 * - The guest room 816 (12 × 10, far behind the lobby so the camera shows one area at a time): a king bed under the
 *   window, bedside tables with the phone, desk and TV, wardrobe, luggage rack, the door in the front wall where the
 *   housekeeper stands. Stage 2 is with the housekeeper at the door, stages 3 – 4 are phone calls at the bedside: the
 *   caller is an invisible character standing on the phone (its bubble floats over the phone).
 * The HV rides the lift between the areas (a fade; it is moved while the place is dark). Same units and axes as `room.ts`.
 */
import {
  type RoomBox,
  type RoomSpot,
  type RoomState,
  type StoryRoom,
  face,
  place,
  spot,
} from './place.js';

/* ---------- the lobby ---------- */

export const HOTEL_BOX: RoomBox = { x0: -9, x1: 9, z0: -5, z1: 5 };
export const HOTEL_INNER: RoomBox = { x0: -8.8, x1: 8.8, z0: -4.8, z1: 4.8 };
export const HOTEL_DOOR = { x: 0, half: 0.9 } as const;

/** The reception desk and the staff side behind it (not walkable). */
export const HOTEL_DESK: RoomBox = { x0: -7.0, x1: -2.2, z0: -3.4, z1: -2.7 };
const DESK_ZONE: RoomBox = { x0: -9, x1: -1.9, z0: -5, z1: -2.7 };
/** The lift doors in the back wall (centres). */
export const HOTEL_LIFTS: readonly number[] = [4.6, 6.8];
/** The guests' table (owner 2026-11-29): a round table between two settees where guests wait to check in. */
export const HOTEL_TABLE: RoomBox = { x0: 4.5, x1: 5.9, z0: 1.3, z1: 2.3 };
export const HOTEL_SETTEES: readonly RoomBox[] = [
  { x0: 3.9, x1: 6.5, z0: 0.3, z1: 0.9 },
  { x0: 3.9, x1: 6.5, z0: 2.7, z1: 3.3 },
];
export const HOTEL_TROLLEY: RoomBox = { x0: -3.3, x1: -2.3, z0: 3.2, z1: 4.3 };
/** Plants in pots (x, z). */
export const HOTEL_PLANTS: readonly { x: number; z: number }[] = [
  { x: -8.3, z: 4.3 },
  { x: 8.3, z: 4.3 },
  { x: 8.3, z: -4.3 },
  { x: -1.4, z: -4.4 },
];

/* ---------- the guest room ---------- */

export const SUITE_BOX: RoomBox = { x0: -6, x1: 6, z0: -45, z1: -35 };
export const SUITE_INNER: RoomBox = { x0: -5.8, x1: 5.8, z0: -44.8, z1: -35.2 };
export const SUITE_DOOR = { x: 3.6, half: 0.7 } as const;
export const SUITE_BED: RoomBox = { x0: -2.2, x1: 2.2, z0: -44.8, z1: -40.8 };
export const SUITE_NIGHTSTANDS: readonly RoomBox[] = [
  { x0: -3.3, x1: -2.4, z0: -44.8, z1: -44.0 },
  { x0: 2.4, x1: 3.3, z0: -44.8, z1: -44.0 },
];
export const SUITE_DESK: RoomBox = { x0: -5.8, x1: -5.0, z0: -40.6, z1: -38.2 };
export const SUITE_WARDROBE: RoomBox = { x0: 5.0, x1: 5.8, z0: -42.4, z1: -39.8 };
export const SUITE_RACK: RoomBox = { x0: 4.6, x1: 5.6, z0: -37.0, z1: -36.3 };
export const SUITE_ARMCHAIR: RoomBox = { x0: -5.6, x1: -4.6, z0: -44.6, z1: -43.6 };
/** The phone on the right bedside table: where the callers of stages 3 – 4 "stand". */
export const SUITE_PHONE = { x: 2.85, z: -44.35 } as const;

/** Lobby and room, one at a time in the camera (`StoryRoom.areas`). */
export const HOTEL_AREAS = [
  { box: HOTEL_BOX, inner: HOTEL_INNER },
  { box: SUITE_BOX, inner: SUITE_INNER },
] as const;

export const HOTEL_CHARACTERS = [
  'you',
  'reception',
  'bellboy',
  'guest1',
  'guest2',
  'guest3',
  'housekeeper',
  'receptionPhone',
  'roomService',
] as const;
export type HotelCharacter = (typeof HOTEL_CHARACTERS)[number];
export type HotelMeet = 'door' | 'desk' | 'lift' | 'roomDoor' | 'phone';

const DOOR_MEET = { x: 0, z: 4.1 };
const RECEPTION = spot(-4.6, -4.0, 0);
const HOUSEKEEPER = spot(SUITE_DOOR.x, -34.9, Math.PI);
/** Where the housekeeper waits once gone (outside every area, never in view). */
const AWAY = spot(40, -40, 0);
/** Where the HV comes out of the lift: just inside the room door / in front of the lobby lifts. */
const SUITE_ARRIVE = spot(2.2, -36.6, Math.PI);
const SUITE_LEAVE = spot(SUITE_DOOR.x, -36.0, 0);

/** §7 "Điểm gặp" of the hotel: where the HV stands; facing the desk, the lifts, the housekeeper or the phone. */
export const HOTEL_MEETS: Readonly<Record<HotelMeet, RoomSpot>> = {
  door: spot(DOOR_MEET.x, DOOR_MEET.z, Math.PI),
  desk: spot(-4.6, -2.0, face({ x: -4.6, z: -2.0 }, RECEPTION)),
  lift: spot(5.7, -4.1, Math.PI),
  roomDoor: spot(SUITE_DOOR.x, -36.4, 0),
  phone: spot(3.0, -43.3, face({ x: 3.0, z: -43.3 }, SUITE_PHONE)),
};

const blockers: readonly RoomBox[] = [
  DESK_ZONE,
  HOTEL_TABLE,
  ...HOTEL_SETTEES,
  HOTEL_TROLLEY,
  ...HOTEL_PLANTS.map((p) => ({ x0: p.x - 0.35, x1: p.x + 0.35, z0: p.z - 0.35, z1: p.z + 0.35 })),
  SUITE_BED,
  ...SUITE_NIGHTSTANDS,
  SUITE_DESK,
  SUITE_WARDROBE,
  SUITE_RACK,
  SUITE_ARMCHAIR,
];

export type HotelState = RoomState<HotelCharacter>;

/** The start of every run: the HV with the suitcase just inside the lobby door, everyone at their places (AC-14.3). */
function start(): HotelState {
  return {
    at: {
      you: place(HOTEL_MEETS.door),
      reception: place(RECEPTION),
      bellboy: place(spot(-3.9, 3.75, Math.PI / 2)),
      // guests waiting to check in at the guests' table
      guest1: place(spot(4.6, 3.0, Math.PI), 'sit'),
      guest2: place(spot(5.8, 3.0, Math.PI), 'sit'),
      guest3: place(spot(5.2, 0.6, 0), 'sit'),
      housekeeper: place(HOUSEKEEPER),
      receptionPhone: place(spot(SUITE_PHONE.x, SUITE_PHONE.z, 0)),
      roomService: place(spot(SUITE_PHONE.x, SUITE_PHONE.z, 0)),
    },
    props: ['suitcase'],
  };
}

const HOTEL_MOVES = [
  'toLift',
  'liftUp',
  'eveningFalls',
  'hangUp',
  'trayArrives',
  'nightPasses',
  'toRoomDoor',
  'liftDown',
] as const;
export type HotelMove = (typeof HOTEL_MOVES)[number];
export const HOTEL_MOVE_IDS: readonly string[] = HOTEL_MOVES;

function moveWalks(move: string): { who: string; to: RoomSpot }[] {
  if (move === 'toLift') return [{ who: 'you', to: HOTEL_MEETS.lift }];
  if (move === 'toRoomDoor') return [{ who: 'you', to: SUITE_LEAVE }];
  return [];
}

const without = (props: readonly string[], ...names: string[]) =>
  props.filter((p) => !names.includes(p));

function applyMove(s: RoomState, move: string): RoomState {
  const at: Record<string, ReturnType<typeof place>> = { ...s.at };
  for (const w of moveWalks(move)) at[w.who] = place(w.to);
  switch (move) {
    case 'liftUp': // up to room 816: the suitcase goes on the luggage rack
      at.you = place(SUITE_ARRIVE);
      return { at, props: [...without(s.props, 'suitcase', 'rackSuitcase'), 'rackSuitcase'] };
    case 'eveningFalls': // the housekeeper has gone; evening
      at.housekeeper = place(AWAY);
      return { at, props: s.props };
    case 'trayArrives': // the meal is on the desk
      return { at, props: [...without(s.props, 'tray'), 'tray'] };
    case 'liftDown': // down with the suitcase
      at.you = place(HOTEL_MEETS.lift);
      return { at, props: [...without(s.props, 'suitcase', 'rackSuitcase', 'tray'), 'suitcase'] };
    default:
      return { at, props: s.props };
  }
}

function atMeet(s: RoomState, meet: string): RoomState {
  const m = HOTEL_MEETS[meet as HotelMeet];
  return m ? { ...s, at: { ...s.at, you: place(m) } } : s;
}

export const HOTEL_ROOM: StoryRoom = {
  box: HOTEL_BOX,
  // the grid spans both areas; only their floors are walkable (`areas`)
  inner: { x0: HOTEL_INNER.x0, x1: HOTEL_INNER.x1, z0: SUITE_INNER.z0, z1: HOTEL_INNER.z1 },
  areas: HOTEL_AREAS,
  door: HOTEL_DOOR,
  speed: 2.6,
  blockers,
  characters: HOTEL_CHARACTERS,
  meets: HOTEL_MEETS,
  stageMeets: ['desk', 'roomDoor', 'phone', 'phone', 'desk'],
  atAfter: ['door', null, 'roomDoor', 'phone', 'lift'],
  start,
  moveWalks,
  applyMove,
  atMeet,
};
