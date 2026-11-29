/**
 * Module 022 V26-61 — the hotel lobby of topic 2's story (spec §7 "Nơi chốn 3D của chủ đề" #2, "Nhân vật của câu chuyện"):
 * an 18 × 10 lobby with the glass door in the front wall, the long reception desk "前台" on the left of the back wall, two
 * lift doors on the right of the back wall, a sofa corner and a luggage trolley; the receptionist behind the desk, a
 * guest on the sofa and a bellboy by the trolley. All three stages are at the desk; between them the HV rides the lift
 * (up without the suitcase, down with it). Same units and axes as `room.ts`.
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

export const HOTEL_BOX: RoomBox = { x0: -9, x1: 9, z0: -5, z1: 5 };
export const HOTEL_INNER: RoomBox = { x0: -8.8, x1: 8.8, z0: -4.8, z1: 4.8 };
export const HOTEL_DOOR = { x: 0, half: 0.9 } as const;

/** The reception desk and the staff side behind it (not walkable). */
export const HOTEL_DESK: RoomBox = { x0: -7.0, x1: -2.2, z0: -3.4, z1: -2.7 };
const DESK_ZONE: RoomBox = { x0: -9, x1: -1.9, z0: -5, z1: -2.7 };
/** The lift doors in the back wall (centres). */
export const HOTEL_LIFTS: readonly number[] = [4.6, 6.8];
export const HOTEL_SOFA: RoomBox = { x0: 3.6, x1: 6.6, z0: 2.7, z1: 3.5 };
export const HOTEL_TABLE: RoomBox = { x0: 4.3, x1: 5.9, z0: 1.3, z1: 1.9 };
export const HOTEL_ARMCHAIR: RoomBox = { x0: 7.4, x1: 8.3, z0: 1.1, z1: 2.0 };
export const HOTEL_TROLLEY: RoomBox = { x0: -3.3, x1: -2.3, z0: 3.2, z1: 4.3 };
/** Plants in pots (x, z). */
export const HOTEL_PLANTS: readonly { x: number; z: number }[] = [
  { x: -8.3, z: 4.3 },
  { x: 8.3, z: 4.3 },
  { x: 8.3, z: -4.3 },
  { x: -1.4, z: -4.4 },
];

export const HOTEL_CHARACTERS = ['you', 'reception', 'bellboy', 'guest1'] as const;
export type HotelCharacter = (typeof HOTEL_CHARACTERS)[number];
export type HotelMeet = 'door' | 'desk' | 'lift';

const DOOR_MEET = { x: 0, z: 4.1 };
const RECEPTION = spot(-4.6, -4.0, 0);

/** §7 "Điểm gặp" of the hotel: where the HV stands; facing the desk / the lifts. */
export const HOTEL_MEETS: Readonly<Record<HotelMeet, RoomSpot>> = {
  door: spot(DOOR_MEET.x, DOOR_MEET.z, Math.PI),
  desk: spot(-4.6, -2.0, face({ x: -4.6, z: -2.0 }, RECEPTION)),
  lift: spot(5.7, -4.1, Math.PI),
};

const blockers: readonly RoomBox[] = [
  DESK_ZONE,
  HOTEL_SOFA,
  HOTEL_TABLE,
  HOTEL_ARMCHAIR,
  HOTEL_TROLLEY,
  ...HOTEL_PLANTS.map((p) => ({ x0: p.x - 0.35, x1: p.x + 0.35, z0: p.z - 0.35, z1: p.z + 0.35 })),
];

export type HotelState = RoomState<HotelCharacter>;

/** The start of every run: the HV with the suitcase just inside the door, everyone at their places (AC-14.3). */
function start(): HotelState {
  return {
    at: {
      you: place(HOTEL_MEETS.door),
      reception: place(RECEPTION),
      bellboy: place(spot(-3.9, 3.75, Math.PI / 2)),
      guest1: place(spot(5.1, 3.05, Math.PI), 'sit'),
    },
    props: ['suitcase'],
  };
}

const HOTEL_MOVES = ['toLift', 'liftUp', 'liftDown'] as const;
export type HotelMove = (typeof HOTEL_MOVES)[number];
export const HOTEL_MOVE_IDS: readonly string[] = HOTEL_MOVES;

function moveWalks(move: string): { who: string; to: RoomSpot }[] {
  return move === 'toLift' ? [{ who: 'you', to: HOTEL_MEETS.lift }] : [];
}

function applyMove(s: RoomState, move: string): RoomState {
  const at = { ...s.at };
  for (const w of moveWalks(move)) at[w.who] = place(w.to);
  const without = s.props.filter((p) => p !== 'suitcase');
  if (move === 'liftUp') return { at, props: without };
  if (move === 'liftDown') return { at, props: [...without, 'suitcase'] };
  return { at, props: s.props };
}

function atMeet(s: RoomState, meet: string): RoomState {
  const m = HOTEL_MEETS[meet as HotelMeet];
  return m ? { ...s, at: { ...s.at, you: place(m) } } : s;
}

export const HOTEL_ROOM: StoryRoom = {
  box: HOTEL_BOX,
  inner: HOTEL_INNER,
  door: HOTEL_DOOR,
  speed: 2.6,
  blockers,
  characters: HOTEL_CHARACTERS,
  meets: HOTEL_MEETS,
  stageMeets: ['desk', 'desk', 'desk'],
  atAfter: ['door', 'lift', 'lift'],
  start,
  moveWalks,
  applyMove,
  atMeet,
};
