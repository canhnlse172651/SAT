/**
 * Module 022 V26-61 — topics 3 – 8 as 3D stories (spec §7 "Câu chuyện của chủ đề 2 – 8", "Nơi chốn 3D của chủ đề",
 * "Nhân vật của câu chuyện"): each one's definition (3 stages = its 3 situations; topic 8 in the order 8.1, 8.3, 8.2) and
 * its place as data (`simpleRoom`): the plan, the people and the scripted moves of the two interludes. The owner asked
 * (2026-11-30) to switch all of them in one go, following the restaurant and the hotel. Units and axes as `room.ts`.
 */
import { type ConvRole, type ConvTopicId, convRole, convTopic } from './catalogue.js';
import {
  type RoomBox,
  type RoomSpot,
  type StoryRoom,
  face,
  place,
  simpleRoom,
  spot,
} from './place.js';
import { type StoryDef, situationStages } from './story.js';

/** Speakers of a topic story: id → the role of the situation `k` it speaks in. */
function rolesOf(topic: ConvTopicId, speakers: Readonly<Record<string, number>>) {
  const t = convTopic(topic);
  const out: Record<string, ConvRole> = {};
  for (const [id, k] of Object.entries(speakers)) {
    const r = t?.situations[k - 1]?.other;
    if (r) out[id] = r;
  }
  return out;
}

const box = (x0: number, z0: number, x1: number, z1: number): RoomBox => ({ x0, x1, z0, z1 });
/** A meet in front of `at` (the HV `d` metres towards +z, facing it). */
const before = (at: { x: number; z: number }, d = 1.6): RoomSpot =>
  spot(at.x, at.z + d, face({ x: at.x, z: at.z + d }, at));

const TOTALS = { turns: [9, 18], words: [15, 30] } as const;
const ROOM18: RoomBox = box(-9, -5, 9, 5);

export interface TopicStory {
  def: StoryDef;
  room: StoryRoom;
}

/* ---------- 3 Siêu thị & chợ ---------- */

export const MARKET = {
  box: ROOM18,
  door: { x: 5.6, half: 0.9 },
  shelves: [box(-7.6, -2.6, -1.8, -2.2), box(-7.6, -0.6, -1.8, -0.2), box(-7.6, 1.4, -1.8, 1.8)],
  fridge: box(-8.8, -4.9, -3.6, -4.2),
  stall: box(3.4, -3.6, 7.6, -2.4),
  counter: box(2.4, 1.8, 4.4, 2.5),
  carts: box(7.4, 3.0, 8.8, 4.6),
  staff: spot(-4.6, -1.4, Math.PI / 2),
  seller: spot(5.5, -4.2, 0),
  cashier: spot(3.4, 1.2, 0),
} as const;
const MARKET_MEETS = {
  door: spot(MARKET.door.x, 4.1, Math.PI),
  shelf: spot(-3.2, -1.4, -Math.PI / 2),
  stall: before(MARKET.seller, 3.0),
  cashier: before(MARKET.cashier, 2.0),
};
const marketRoom = simpleRoom({
  box: MARKET.box,
  door: MARKET.door,
  blockers: [...MARKET.shelves, MARKET.fridge, MARKET.stall, MARKET.counter, MARKET.carts],
  characters: ['you', 'staff', 'seller', 'cashier', 'guest1', 'guest2'],
  meets: MARKET_MEETS,
  stageMeets: ['shelf', 'stall', 'cashier'],
  atAfter: ['door', null, null],
  start: () => ({
    at: {
      you: place(MARKET_MEETS.door),
      staff: place(MARKET.staff),
      seller: place(MARKET.seller),
      cashier: place(MARKET.cashier),
      guest1: place(spot(0.4, 3.4, Math.PI / 2)), // a shopper with a trolley
      guest2: place(spot(7.9, -1.6, -Math.PI / 2)), // choosing fruit
    },
    props: ['basket'],
  }),
  moves: {
    toFridge: { walks: [{ who: 'you', to: spot(-6.2, -3.5, Math.PI) }] },
    takeMilk: { add: ['milk'] },
    toMarket: { walks: [{ who: 'you', to: spot(3.0, -1.0, Math.PI / 2) }] },
    getApples: { add: ['apples'] },
    toCashier: { walks: [{ who: 'you', to: spot(1.4, 3.6, Math.PI / 2) }] },
  },
});
const MARKET_STORY: StoryDef = {
  topic: 'sieu-thi-cho',
  place: 'siêu thị',
  area: 'siêu thị',
  roles: rolesOf('sieu-thi-cho', { staff: 1, seller: 2, cashier: 3 }),
  meetNames: { door: 'Cửa vào', shelf: 'Kệ hàng', stall: 'Sạp hoa quả', cashier: 'Quầy thu ngân' },
  stages: situationStages(
    'sieu-thi-cho',
    [1, 2, 3],
    ['shelf', 'stall', 'cashier'],
    ['staff', 'seller', 'cashier'],
  ),
  moves: ['toFridge', 'takeMilk', 'toMarket', 'getApples', 'toCashier'],
  totals: TOTALS,
};

/* ---------- 4 Trà sữa & cà phê ---------- */

export const DRINKS = {
  box: box(-8, -5, 8, 5),
  door: { x: 4.5, half: 0.9 },
  order: box(-6.4, -2.8, -1.6, -2.2),
  bar: box(-1.2, -4.8, 2.2, -4.1),
  pickup: box(2.6, -2.8, 6.2, -2.2),
  tables: [
    { x: -4.6, z: 2.0, yours: true },
    { x: 0.4, z: 2.6, yours: false },
    { x: 5.6, z: 1.6, yours: false },
  ],
  staffOrder: spot(-4.0, -3.6, 0),
  staffPickup: spot(4.4, -3.6, 0),
} as const;
const tableBox = (t: { x: number; z: number }) => box(t.x - 0.5, t.z - 0.5, t.x + 0.5, t.z + 0.5);
const DRINKS_SEAT = spot(DRINKS.tables[0].x - 0.85, DRINKS.tables[0].z, Math.PI / 2);
const DRINKS_MEETS = {
  door: spot(DRINKS.door.x, 4.1, Math.PI),
  order: before(DRINKS.staffOrder, 2.2),
  pickup: before(DRINKS.staffPickup, 2.2),
  table: spot(DRINKS.tables[0].x - 0.85, DRINKS.tables[0].z + 0.95, Math.PI),
};
const drinksRoom = simpleRoom({
  box: DRINKS.box,
  door: DRINKS.door,
  // only the counters: the staff walks behind them from the order counter to the pickup counter
  blockers: [
    DRINKS.order,
    DRINKS.bar,
    DRINKS.pickup,
    ...DRINKS.tables.map(tableBox),
    ...DRINKS.tables.flatMap((t) => [
      box(t.x - 1.1, t.z - 0.25, t.x - 0.6, t.z + 0.25),
      box(t.x + 0.6, t.z - 0.25, t.x + 1.1, t.z + 0.25),
    ]),
  ],
  characters: ['you', 'staff', 'guest1', 'guest2', 'guest3'],
  meets: DRINKS_MEETS,
  seats: { table: DRINKS_SEAT },
  stageMeets: ['order', 'order', 'pickup'],
  atAfter: ['door', 'table', 'table'],
  start: () => ({
    at: {
      you: place(DRINKS_MEETS.door),
      staff: place(DRINKS.staffOrder),
      guest1: place(spot(DRINKS.tables[1].x - 0.85, DRINKS.tables[1].z, Math.PI / 2), 'sit'),
      guest2: place(spot(DRINKS.tables[1].x + 0.85, DRINKS.tables[1].z, -Math.PI / 2), 'sit'),
      guest3: place(spot(DRINKS.tables[2].x + 0.85, DRINKS.tables[2].z, -Math.PI / 2), 'sit'),
    },
    props: [],
  }),
  moves: {
    brewTea: { walks: [{ who: 'staff', to: DRINKS.staffPickup }], add: ['teaOnCounter'] },
    takeTea: { walks: [{ who: 'you', to: DRINKS_MEETS.pickup }] },
    teaToTable: {
      walks: [{ who: 'you', to: DRINKS_MEETS.table }],
      remove: ['teaOnCounter'],
      add: ['teaOnTable'],
    },
    staffToOrder: { walks: [{ who: 'staff', to: DRINKS.staffOrder }] },
    coffeeToTable: { walks: [{ who: 'you', to: DRINKS_MEETS.table }], add: ['coffeeOnTable'] },
    sitDown: { set: { you: place(DRINKS_SEAT, 'sit') } },
    staffToPickup: { walks: [{ who: 'staff', to: DRINKS.staffPickup }] },
  },
});
const DRINKS_STORY: StoryDef = {
  topic: 'tra-sua-ca-phe',
  place: 'quán',
  area: 'quán',
  roles: rolesOf('tra-sua-ca-phe', { staff: 1 }),
  meetNames: {
    door: 'Cửa vào',
    order: 'Quầy gọi đồ uống',
    pickup: 'Quầy nhận đồ',
    table: 'Bàn của bạn',
  },
  stages: situationStages(
    'tra-sua-ca-phe',
    [1, 2, 3],
    ['order', 'order', 'pickup'],
    ['staff', 'staff', 'staff'],
  ),
  moves: [
    'brewTea',
    'takeTea',
    'teaToTable',
    'staffToOrder',
    'coffeeToTable',
    'sitDown',
    'staffToPickup',
  ],
  totals: TOTALS,
};

/* ---------- 5 Đi lại & hỏi đường ---------- */

export const TRAVEL = {
  box: box(-11, -6, 11, 6),
  door: { x: -10.5, half: 0.5 },
  /** The street across the middle (with a zebra crossing); its kerbs. */
  street: box(-11, -1.2, 11, 2.6),
  shelter: box(-8.4, -4.4, -5.6, -3.4),
  taxi: box(1.6, 0.4, 4.6, 1.8),
  metro: box(6.4, -5.8, 10.2, -3.6),
  signpost: box(-2.6, -2.6, -2.2, -2.2),
  passerby: spot(-4.0, -2.4, -Math.PI / 2),
  driver: spot(5.1, 1.1, -Math.PI / 2),
  metroStaff: spot(8.3, -2.9, 0),
} as const;
const TRAVEL_MEETS = {
  door: spot(-7.6, -3.0, Math.PI / 2),
  corner: spot(-5.2, -2.4, Math.PI / 2),
  taxi: spot(5.1, 3.4, Math.PI),
  metro: before(TRAVEL.metroStaff, 1.4),
};
const travelRoom = simpleRoom({
  box: TRAVEL.box,
  door: TRAVEL.door,
  speed: 3.0, // outdoors, a brisker walk over the larger corner
  // the street is crossed only on the zebra crossing (x 0 – 2)
  blockers: [
    box(-11, -1.2, 0, 2.6),
    box(2, -1.2, 11, 2.6),
    TRAVEL.shelter,
    TRAVEL.metro,
    TRAVEL.signpost,
  ],
  characters: ['you', 'passerby', 'driver', 'metroStaff', 'guest1', 'guest2'],
  meets: TRAVEL_MEETS,
  stageMeets: ['corner', 'taxi', 'metro'],
  atAfter: ['door', 'taxi', null],
  start: () => ({
    at: {
      you: place(TRAVEL_MEETS.door),
      passerby: place(TRAVEL.passerby),
      driver: place(TRAVEL.driver),
      metroStaff: place(TRAVEL.metroStaff),
      guest1: place(spot(-7.0, -3.9, 0)), // waiting for the bus, under the shelter
      guest2: place(spot(-1.0, 4.6, Math.PI / 2)), // walking by
    },
    props: [],
  }),
  moves: {
    passerbyLeaves: { walks: [{ who: 'passerby', to: spot(-9.8, -5.2, Math.PI) }] },
    toTaxi: { walks: [{ who: 'you', to: TRAVEL_MEETS.taxi }], add: ['taxiDoor'] },
    rideToMetro: {
      set: { you: place(spot(6.6, -1.7, Math.PI)), passerby: place(spot(30, -30, 0)) },
      remove: ['taxiDoor'],
    },
  },
});
const TRAVEL_STORY: StoryDef = {
  topic: 'di-lai',
  place: 'góc phố',
  area: 'góc phố',
  roles: rolesOf('di-lai', { passerby: 1, driver: 2, metroStaff: 3 }),
  meetNames: {
    door: 'Đầu vỉa hè',
    corner: 'Góc phố',
    taxi: 'Bãi taxi',
    metro: 'Lối xuống tàu điện ngầm',
  },
  stages: situationStages(
    'di-lai',
    [1, 2, 3],
    ['corner', 'taxi', 'metro'],
    ['passerby', 'driver', 'metroStaff'],
  ),
  moves: ['passerbyLeaves', 'toTaxi', 'rideToMetro'],
  totals: TOTALS,
};

/* ---------- 6 Bệnh viện & nhà thuốc ---------- */

export const CLINIC = {
  box: ROOM18,
  door: { x: -1.0, half: 0.9 },
  register: box(-8.0, -3.4, -4.0, -2.7),
  pharmacy: box(-0.4, -3.4, 3.6, -2.7),
  /** The open-fronted consulting room on the right: its partition, the doctor's desk, the examination bed. */
  partition: box(4.6, -5, 4.9, -1.4),
  desk: box(5.8, -3.6, 7.6, -2.9),
  bed: box(7.9, -4.8, 8.8, -2.6),
  benches: [box(-7.2, 0.9, -2.4, 1.3), box(-7.2, 2.6, -2.4, 3.0)],
  clerk: spot(-6.0, -4.0, 0),
  doctor: spot(6.7, -4.1, 0),
  pharmacist: spot(1.6, -4.0, 0),
} as const;
const CLINIC_BENCH = spot(-3.2, 1.25, Math.PI);
const CLINIC_MEETS = {
  door: spot(CLINIC.door.x, 4.1, Math.PI),
  register: before(CLINIC.clerk, 2.0),
  clinic: before(CLINIC.doctor, 2.4),
  pharmacy: before(CLINIC.pharmacist, 2.0),
  bench: spot(-3.2, 2.1, Math.PI),
};
const clinicRoom = simpleRoom({
  box: CLINIC.box,
  door: CLINIC.door,
  blockers: [
    box(-9, -5, -3.7, -2.7),
    box(-0.7, -5, 3.9, -2.7),
    CLINIC.partition,
    CLINIC.desk,
    CLINIC.bed,
    ...CLINIC.benches,
  ],
  characters: ['you', 'clerk', 'doctor', 'pharmacist', 'guest1', 'guest2'],
  meets: CLINIC_MEETS,
  seats: { bench: CLINIC_BENCH },
  stageMeets: ['register', 'clinic', 'pharmacy'],
  atAfter: ['door', 'bench', null],
  start: () => ({
    at: {
      you: place(CLINIC_MEETS.door),
      clerk: place(CLINIC.clerk),
      doctor: place(CLINIC.doctor),
      pharmacist: place(CLINIC.pharmacist),
      guest1: place(spot(-6.2, 1.15, Math.PI), 'sit'),
      guest2: place(spot(-4.6, 2.85, Math.PI), 'sit'),
    },
    props: [],
  }),
  moves: {
    toBench: { walks: [{ who: 'you', to: CLINIC_MEETS.bench }] },
    sitBench: { set: { you: place(CLINIC_BENCH, 'sit') } },
    clinicLight: { add: ['lampOn'] },
    leaveClinic: { walks: [{ who: 'you', to: spot(3.6, -0.8, -Math.PI / 2) }], remove: ['lampOn'] },
  },
});
const CLINIC_STORY: StoryDef = {
  topic: 'benh-vien',
  place: 'bệnh viện',
  area: 'sảnh bệnh viện',
  roles: rolesOf('benh-vien', { clerk: 1, doctor: 2, pharmacist: 3 }),
  meetNames: {
    door: 'Cửa vào',
    register: 'Quầy đăng ký',
    clinic: 'Phòng khám',
    pharmacy: 'Quầy thuốc',
    bench: 'Hàng ghế chờ',
  },
  stages: situationStages(
    'benh-vien',
    [1, 2, 3],
    ['register', 'clinic', 'pharmacy'],
    ['clerk', 'doctor', 'pharmacist'],
  ),
  moves: ['toBench', 'sitBench', 'clinicLight', 'leaveClinic'],
  totals: TOTALS,
};

/* ---------- 7 Ngân hàng & bưu điện ---------- */

export const BANK = {
  box: ROOM18,
  door: { x: 0, half: 0.9 },
  bankCounter: box(-8.2, -3.4, -1.4, -2.7),
  postCounter: box(1.8, -3.4, 7.6, -2.7),
  ticket: box(4.6, 3.4, 5.2, 4.0),
  chairs: [box(-6.4, 0.8, -2.2, 1.2)],
  teller: spot(-5.6, -4.0, 0),
  teller2: spot(-2.8, -4.0, 0),
  clerk: spot(4.6, -4.0, 0),
} as const;
const BANK_CHAIR = spot(-3.0, 1.15, Math.PI);
const BANK_MEETS = {
  door: spot(BANK.door.x, 4.1, Math.PI),
  bank: before(BANK.teller, 2.0),
  post: before(BANK.clerk, 2.0),
  chairs: spot(-3.0, 2.0, Math.PI),
};
const bankRoom = simpleRoom({
  box: BANK.box,
  door: BANK.door,
  blockers: [box(-9, -5, -1.1, -2.7), box(1.5, -5, 7.9, -2.7), BANK.ticket, ...BANK.chairs],
  characters: ['you', 'teller', 'clerk', 'teller2', 'guest1', 'guest2'],
  meets: BANK_MEETS,
  seats: { chairs: BANK_CHAIR },
  stageMeets: ['bank', 'bank', 'post'],
  atAfter: ['door', 'chairs', null],
  start: () => ({
    at: {
      you: place(BANK_MEETS.door),
      teller: place(BANK.teller),
      clerk: place(BANK.clerk),
      teller2: place(BANK.teller2),
      guest1: place(spot(-2.8, -2.0, Math.PI)), // at the other counter
      guest2: place(spot(-5.4, 1.15, Math.PI), 'sit'),
    },
    props: [],
  }),
  moves: {
    toTicket: { walks: [{ who: 'you', to: spot(4.9, 2.8, Math.PI) }] },
    takeTicket: { add: ['ticket'] },
    waitChairs: { walks: [{ who: 'you', to: BANK_MEETS.chairs }] },
    sitChairs: { set: { you: place(BANK_CHAIR, 'sit') } },
    carryGift: {
      walks: [{ who: 'you', to: spot(2.0, -0.8, Math.PI / 2) }],
      add: ['gift'],
      remove: ['ticket'],
    },
  },
});
const BANK_STORY: StoryDef = {
  topic: 'ngan-hang-buu-dien',
  place: 'ngân hàng',
  area: 'ngân hàng',
  roles: rolesOf('ngan-hang-buu-dien', { teller: 1, clerk: 3 }),
  meetNames: {
    door: 'Cửa vào',
    bank: 'Quầy ngân hàng',
    post: 'Quầy bưu điện',
    chairs: 'Hàng ghế chờ',
  },
  stages: situationStages(
    'ngan-hang-buu-dien',
    [1, 2, 3],
    ['bank', 'bank', 'post'],
    ['teller', 'teller', 'clerk'],
  ),
  moves: ['toTicket', 'takeTicket', 'waitChairs', 'sitChairs', 'carryGift'],
  totals: TOTALS,
};

/* ---------- 8 Ga tàu (V26-64: the train station on its own) ---------- */

export const STATION = {
  box: box(-11, -6, 11, 6),
  door: { x: 0, half: 1.0 },
  ticketCounter: box(-9.6, -4.4, -4.6, -3.7),
  gates: box(-1.6, -4.8, 3.6, -4.3),
  benches: [box(-1.4, -1.6, 3.4, -1.2)],
  /** The platform on the right: a railing with an opening keeps it apart from the hall. */
  railing: box(5.6, -2.3, 11, -2.0),
  seller: spot(-7.1, -5.0, 0),
  gateStaff: spot(1.0, -3.5, 0),
  conductor: spot(8.2, -5.2, 0),
} as const;
const STATION_MEETS = {
  door: spot(STATION.door.x, 5.1, Math.PI),
  ticket: before(STATION.seller, 2.2),
  gate: before(STATION.gateStaff, 1.3),
  train: before(STATION.conductor, 1.4),
};
const stationRoom = simpleRoom({
  box: STATION.box,
  door: STATION.door,
  blockers: [box(-11, -6, -4.3, -3.7), STATION.gates, ...STATION.benches, STATION.railing],
  characters: ['you', 'seller', 'gateStaff', 'conductor', 'guest1', 'guest2'],
  meets: STATION_MEETS,
  stageMeets: ['ticket', 'gate', 'train'],
  atAfter: ['door', null, 'gate'],
  start: () => ({
    at: {
      you: place(STATION_MEETS.door),
      seller: place(STATION.seller),
      gateStaff: place(STATION.gateStaff),
      conductor: place(STATION.conductor),
      guest1: place(spot(-3.0, 2.6, Math.PI / 2)), // a passenger with a suitcase
      guest2: place(spot(2.6, -1.4, Math.PI), 'sit'),
    },
    props: [],
  }),
  moves: {
    nextMorning: { set: { you: place(spot(-1.0, -0.6, Math.PI)) }, add: ['suitcase'] },
    trainArrives: { add: ['train'] },
  },
});
const STATION_STORY: StoryDef = {
  topic: 'ga-tau-san-bay',
  place: 'nhà ga',
  area: 'nhà ga',
  roles: {
    ...rolesOf('ga-tau-san-bay', { seller: 1, gateStaff: 3 }),
    conductor: convRole('Nhân viên tàu', '列车员', 'lièchēyuán'),
  },
  meetNames: {
    door: 'Cửa vào',
    ticket: 'Quầy bán vé tàu',
    gate: 'Cửa ra sân ga',
    train: 'Cửa toa tàu',
  },
  stages: [
    ...situationStages('ga-tau-san-bay', [1, 3], ['ticket', 'gate'], ['seller', 'gateStaff']),
    {
      n: 3,
      id: 'ga-tau-san-bay-c3',
      name: 'Lên tàu tìm chỗ',
      hanzi: '上车找座位',
      pinyin: 'shàng chē zhǎo zuòwèi',
      level: 2,
      meet: 'train',
      speaker: 'conductor',
    },
  ],
  moves: ['nextMorning', 'trainArrives'],
  totals: { turns: [9, 20], words: [15, 35] },
};

/* ---------- 9 Sân bay (V26-64: the airport hall) ---------- */

export const AIRPORT = {
  box: box(-11, -6, 11, 6),
  door: { x: 0, half: 1.2 },
  checkin: box(-10.2, -4.4, -4.8, -3.7),
  exchange: box(-3.2, -4.4, 0.4, -3.7),
  /** The SIM-card kiosk in the hall (an island counter, the clerk behind it). */
  sim: box(-8.6, 1.0, -5.4, 1.6),
  /** Passport control: booths in a row with a gap the travellers pass. */
  border: box(2.6, -4.6, 10.4, -3.8),
  seats: [box(1.4, 1.2, 6.6, 1.6)],
  airStaff: spot(-7.5, -5.0, 0),
  exchanger: spot(-1.4, -5.0, 0),
  simStaff: spot(-7.0, 0.4, 0),
  officer: spot(6.5, -5.1, 0),
} as const;
const AIRPORT_MEETS = {
  door: spot(AIRPORT.door.x, 5.1, Math.PI),
  checkin: before(AIRPORT.airStaff, 2.2),
  exchange: before(AIRPORT.exchanger, 2.2),
  sim: before(AIRPORT.simStaff, 2.0),
  border: before(AIRPORT.officer, 2.3),
};
const airportRoom = simpleRoom({
  box: AIRPORT.box,
  door: AIRPORT.door,
  blockers: [
    box(-11, -6, -4.5, -3.7),
    box(-3.5, -6, 0.7, -3.7),
    AIRPORT.sim,
    AIRPORT.border,
    ...AIRPORT.seats,
  ],
  characters: ['you', 'airStaff', 'exchanger', 'simStaff', 'officer', 'guest1', 'guest2'],
  meets: AIRPORT_MEETS,
  stageMeets: ['checkin', 'exchange', 'sim', 'border'],
  atAfter: ['door', 'checkin', 'exchange', 'sim'],
  start: () => ({
    at: {
      you: place(AIRPORT_MEETS.door),
      airStaff: place(AIRPORT.airStaff),
      exchanger: place(AIRPORT.exchanger),
      simStaff: place(AIRPORT.simStaff),
      officer: place(AIRPORT.officer),
      guest1: place(spot(-2.0, 2.4, Math.PI / 2)), // a traveller pulling a suitcase
      guest2: place(spot(3.0, 1.45, Math.PI), 'sit'),
    },
    props: ['suitcase'],
  }),
  moves: {
    // the suitcase goes on the belt, the HV gets the boarding pass
    checkBag: { remove: ['suitcase'], add: ['boardingPass'] },
    pocketCash: { add: ['dollars'] },
    newSim: { add: ['phone'] },
  },
});
const AIRPORT_STORY: StoryDef = {
  topic: 'san-bay',
  place: 'sân bay',
  area: 'sảnh sân bay',
  roles: {
    ...rolesOf('ga-tau-san-bay', { airStaff: 2 }),
    exchanger: convRole('Nhân viên đổi tiền', '工作人员', 'gōngzuò rényuán'),
    simStaff: convRole('Nhân viên bán thẻ SIM', '工作人员', 'gōngzuò rényuán'),
    officer: convRole('Nhân viên xuất cảnh', '边检人员', 'biānjiǎn rényuán'),
  },
  meetNames: {
    door: 'Cửa vào',
    checkin: 'Quầy làm thủ tục bay',
    exchange: 'Quầy đổi tiền',
    sim: 'Quầy bán thẻ SIM',
    border: 'Quầy kiểm tra xuất cảnh',
  },
  stages: [
    { ...situationStages('ga-tau-san-bay', [2], ['checkin'], ['airStaff'])[0]!, id: 'san-bay-c1' },
    {
      n: 2,
      id: 'san-bay-c2',
      name: 'Đổi tiền',
      hanzi: '换钱',
      pinyin: 'huàn qián',
      level: 3,
      meet: 'exchange',
      speaker: 'exchanger',
    },
    {
      n: 3,
      id: 'san-bay-c3',
      name: 'Mua thẻ SIM',
      hanzi: '买电话卡',
      pinyin: 'mǎi diànhuàkǎ',
      level: 3,
      meet: 'sim',
      speaker: 'simStaff',
    },
    {
      n: 4,
      id: 'san-bay-c4',
      name: 'Qua cửa xuất cảnh',
      hanzi: '出境检查',
      pinyin: 'chūjìng jiǎnchá',
      level: 3,
      meet: 'border',
      speaker: 'officer',
    },
  ],
  moves: ['checkBag', 'pocketCash', 'newSim'],
  totals: { turns: [12, 26], words: [20, 45] },
};

/** Topics 3 – 8 in the order of §7 (all switched on 2026-11-30, owner), then the airport (V26-64). */
export const TOPIC_STORIES: readonly TopicStory[] = [
  { def: MARKET_STORY, room: marketRoom },
  { def: DRINKS_STORY, room: drinksRoom },
  { def: TRAVEL_STORY, room: travelRoom },
  { def: CLINIC_STORY, room: clinicRoom },
  { def: BANK_STORY, room: bankRoom },
  { def: STATION_STORY, room: stationRoom },
  { def: AIRPORT_STORY, room: airportRoom },
];
