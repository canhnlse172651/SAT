/**
 * 022 V26-64 — topic 9 "Sân bay" in 3D: the departures hall of the airport — the check-in counters "值机" with their
 * baggage scale and the belt behind, the currency exchange "货币兑换" with its rate board, the SIM-card island
 * "电话卡", passport control "边防检查" (a row of booths), a departures board and a row of seats; through the tall glass
 * back wall the apron with two planes at their gates (standing still) and the control tower.
 */
import { AIRPORT, TOPIC_STORIES } from '@sat/shared';
import type { Builder } from '../village/city-art';
import { counter, figure, group, pot, signs, slab } from './art-kit';
import type { PlaceArt } from './story-place';

const room = TOPIC_STORIES.find((t) => t.def.topic === 'san-bay')?.room;
/** The camera keeps this much above the back wall: the apron and its planes show. */
const VIEW_H = 6.2;

function build(b: Builder): void {
  const { x0, x1, z0, z1 } = AIRPORT.box;
  const w = x1 - x0;
  const d = z1 - z0;
  b.box('paving@paving', 0, -0.12, 0, 90, 0.1, 70, 0, 1);
  b.box('stone@tiles', 0, -0.05, (z0 + z1) / 2, w, 0.1, d, 0, 1);
  // side walls, the glass back wall (low sill, tall panes between mullions, a beam), the front wall with the doors
  for (const s of [-1, 1])
    b.box('wall1', s > 0 ? x1 + 0.1 : x0 - 0.1, 1.5, (z0 + z1) / 2, 0.2, 3.0, d + 0.4);
  b.box('stone', 0, 0.2, z0 - 0.1, w + 0.4, 0.4, 0.2);
  b.box('glass', 0, 0.7, z0 - 0.1, w, 0.6, 0.04);
  for (let x = x0; x <= x1 + 0.01; x += 2.0) b.box('post', x, 1.6, z0 - 0.1, 0.08, 3.2, 0.12);
  b.box('post', 0, 3.2, z0 - 0.1, w + 0.4, 0.12, 0.16);
  const l = AIRPORT.door.x - AIRPORT.door.half;
  const r = AIRPORT.door.x + AIRPORT.door.half;
  b.box('wall1', (x0 + l) / 2, 0.2, z1 + 0.1, l - x0 + 0.2, 0.4, 0.2);
  b.box('wall1', (r + x1) / 2, 0.2, z1 + 0.1, x1 - r + 0.2, 0.4, 0.2);
  for (const x of [l, r]) b.box('glass', x, 0.6, z1 + 0.1, 0.1, 1.2, 0.24);

  // check-in: a long counter, a baggage scale at each desk, the belt behind it and a lit band above
  const ci = AIRPORT.checkin;
  counter(b, ci, 'frame', 'stone', 'primary', 1.0);
  for (const x of [ci.x0 + 0.9, AIRPORT.airStaff.x + 1.1, ci.x1 - 0.9]) {
    b.box('post', x, 0.2, ci.z1 + 0.32, 0.8, 0.4, 0.55);
    b.box('kerb', x, 0.41, ci.z1 + 0.32, 0.72, 0.03, 0.48);
    b.box('flat:lamp', x - 0.25, 1.12, ci.z1 - 0.1, 0.22, 0.14, 0.02);
  }
  b.box('post', (ci.x0 + ci.x1) / 2, 0.5, z0 + 0.45, ci.x1 - ci.x0, 0.12, 0.7);
  b.box('kerb', (ci.x0 + ci.x1) / 2, 0.57, z0 + 0.45, ci.x1 - ci.x0 - 0.1, 0.02, 0.6);
  for (let x = ci.x0 + 0.6; x < ci.x1; x += 1.4) b.box('navy', x, 0.85, z0 + 0.12, 0.6, 0.5, 0.04);
  b.box('navy', (ci.x0 + ci.x1) / 2, 2.4, z0 + 0.25, ci.x1 - ci.x0, 0.5, 0.1);

  // currency exchange: a small booth with a glass screen and the rate board behind
  const ex = AIRPORT.exchange;
  counter(b, ex, 'gold', 'stone', 'frame', 1.0);
  b.box('glass', (ex.x0 + ex.x1) / 2, 1.5, ex.z1 - 0.05, ex.x1 - ex.x0 - 0.2, 0.9, 0.03);
  b.box('frame', (ex.x0 + ex.x1) / 2, 1.97, ex.z1 - 0.05, ex.x1 - ex.x0, 0.06, 0.06);
  b.box('navy', (ex.x0 + ex.x1) / 2, 1.75, z0 + 0.15, 2.6, 1.3, 0.08);
  for (let i = 0; i < 5; i++) {
    b.box('flat:lamp', ex.x0 + 1.0, 2.2 - i * 0.22, z0 + 0.2, 0.7, 0.08, 0.01);
    b.box('gold', ex.x0 + 2.4, 2.2 - i * 0.22, z0 + 0.2, 0.9, 0.08, 0.01);
  }

  // the SIM-card island: a bright counter with phones on show, a stand with a poster
  const sm = AIRPORT.sim;
  counter(b, sm, 'brand', 'frame', 'gold', 1.0);
  for (let i = 0; i < 5; i++)
    b.box('navy', sm.x0 + 0.5 + i * 0.55, 1.06, (sm.z0 + sm.z1) / 2, 0.22, 0.04, 0.38);
  b.box('post', sm.x0 + 0.25, 1.4, (sm.z0 + sm.z1) / 2, 0.08, 1.8, 0.08);
  b.box('brand', sm.x0 + 0.25, 1.85, (sm.z0 + sm.z1) / 2 + 0.06, 0.7, 0.9, 0.03);

  // passport control: three booths with glass tops, lanes between them, a line on the floor
  const bd = AIRPORT.border;
  const bw = (bd.x1 - bd.x0) / 3;
  for (let i = 0; i < 3; i++) {
    const cx = bd.x0 + bw * (i + 0.5);
    b.box('wall5', cx, 0.6, (bd.z0 + bd.z1) / 2, bw - 0.9, 1.2, bd.z1 - bd.z0);
    b.box('glass', cx, 1.6, (bd.z0 + bd.z1) / 2, bw - 0.9, 0.8, bd.z1 - bd.z0 - 0.1);
    b.box('frame', cx, 2.05, (bd.z0 + bd.z1) / 2, bw - 0.8, 0.1, bd.z1 - bd.z0 + 0.1);
    b.box('flat:lamp', cx - bw / 2 + 0.25, 2.3, bd.z1, 0.3, 0.2, 0.04);
  }
  b.box('gold', (bd.x0 + bd.x1) / 2, 0.0, bd.z1 + 1.6, bd.x1 - bd.x0, 0.01, 0.1);

  // the departures board between the exchange and passport control
  b.box('post', 1.5, 2.8, z0 + 0.3, 1.6, 2.0, 0.12);
  for (let i = 0; i < 7; i++) b.box('flat:lamp', 1.5, 3.55 - i * 0.24, z0 + 0.37, 1.4, 0.1, 0.01);

  // the seats
  for (const st of AIRPORT.seats) {
    slab(b, 'navy', st, 0.36, 0.08);
    b.box('navy', (st.x0 + st.x1) / 2, 0.66, st.z1 - 0.05, st.x1 - st.x0, 0.5, 0.08);
    for (let x = st.x0 + 0.2; x <= st.x1; x += 1.0)
      b.box('post', x, 0.18, (st.z0 + st.z1) / 2, 0.06, 0.36, 0.3);
  }
  pot(b, x0 + 0.6, z1 - 0.6, 1.2);
  pot(b, x1 - 0.6, z1 - 0.6, 1.2);
  pot(b, 8.6, 1.4, 1.0);
}

/** A parked passenger plane at its gate: nose toward the terminal at `nz`, fuselage, wings with engines, tail fin. */
function plane(b: Builder, cx: number, nz: number): void {
  const len = 7.0;
  const zc = nz - 0.5 - len / 2;
  b.sphere('frame', cx, 1.1, nz - 0.5, 0.55, 0.55, 0.6);
  b.box('glass', cx, 1.32, nz - 0.12, 0.5, 0.16, 0.2);
  b.box('frame', cx, 1.1, zc, 1.1, 1.1, len);
  b.box('brand', cx, 1.66, zc, 0.3, 0.02, len);
  // the wings and their engines
  b.box('frame', cx, 0.95, nz - 2.3, 8.0, 0.08, 1.4);
  b.box('primary', cx - 4.0, 1.0, nz - 2.5, 0.1, 0.4, 0.6);
  b.box('primary', cx + 4.0, 1.0, nz - 2.5, 0.1, 0.4, 0.6);
  for (const s of [-1, 1]) {
    b.box('post', cx + s * 2.0, 0.6, nz - 2.0, 0.42, 0.42, 1.0);
    b.cyl('post', cx + s * 0.5, 0.0, nz - 2.7, 0.15, 0.55, 10);
  }
  b.cyl('post', cx, 0.0, nz - 1.0, 0.1, 0.55, 8);
  // the tail: a fin in the airline colour, small tailplanes
  b.box('primary', cx, 2.2, zc - len / 2 + 0.5, 0.12, 1.6, 1.0);
  b.box('frame', cx, 1.4, zc - len / 2 + 0.4, 3.0, 0.06, 0.8);
}

/** Behind the glass: the apron with lead-in lines, two planes at their gates with jet bridges, the control tower. */
function outside(b: Builder): void {
  const z0 = AIRPORT.box.z0;
  b.box('roof5@cobble', 0, -0.06, z0 - 7, 70, 0.04, 14, 0, 1);
  for (const x of [-5.5, 5.5]) {
    b.box('gold', x, -0.035, z0 - 5, 0.12, 0.01, 8);
    plane(b, x, z0 - 0.3);
    // the jet bridge from the terminal to the front door of the plane
    b.box('wall1', x + 1.1, 1.4, z0 - 0.45, 0.9, 0.9, 0.5);
    
  }
  b.box('gold', 0, -0.035, z0 - 9, 70, 0.01, 0.12);
  // the control tower on the left of the terminal
  b.cyl('wall1', -14.0, 0.0, z0 - 2.5, 0.6, 5.2, 12);
  b.cyl('glass', -14.0, 5.2, z0 - 2.5, 1.1, 0.8, 12);
  b.cyl('frame', -14.0, 6.0, z0 - 2.5, 1.2, 0.2, 12);
}

export const AIRPORT_ART: PlaceArt | null = room
  ? {
      room,
      wallH: VIEW_H,
      figures: {
        airStaff: figure('female', 'rosy', 'bun', 'brown', 'shirt', 'skirt', 'leather'),
        exchanger: figure('female', 'light', 'bob', 'black', 'vest', 'skirt', 'leather'),
        simStaff: figure('male', 'tan', 'spiky', 'black', 'shirt', 'pants', 'sneakers'),
        officer: figure('male', 'light', 'side', 'black', 'jacket', 'pants', 'leather'),
        guest1: figure('male', 'golden', 'side', 'brown', 'hoodie', 'pants', 'sneakers'),
        guest2: figure('female', 'light', 'long', 'black', 'sweater', 'flare', 'boots'),
      },
      walkers: ['you'],
      sitters: ['guest2'],
      crowd: ['guest1', 'guest2'],
      hidden: [],
      fixed: ['airStaff', 'exchanger', 'simStaff', 'officer', 'guest1', 'guest2'],
      companion: null,
      friendNear: {},
      seats: {},
      movers: ['you'],
      build(b) {
        build(b);
        outside(b);
      },
      signs: (font) => {
        const z = AIRPORT.box.z0;
        return signs(
          [
            {
              text: '值机',
              x: AIRPORT.airStaff.x,
              y: 2.4,
              z: z + 0.32,
              w: 1.4,
              h: 0.45,
              bg: '#0d2a78',
              fg: '#ffffff',
              border: '#3fb6ec',
            },
            {
              text: '货币兑换',
              x: AIRPORT.exchanger.x,
              y: 2.75,
              z: z + 0.22,
              w: 2.0,
              h: 0.45,
              bg: '#a01e18',
              fg: '#ffe7a3',
              border: '#e9b949',
            },
            {
              text: '电话卡',
              x: AIRPORT.sim.x0 + 0.25,
              y: 2.15,
              z: (AIRPORT.sim.z0 + AIRPORT.sim.z1) / 2 + 0.08,
              w: 1.2,
              h: 0.4,
              bg: '#e46a1f',
              fg: '#ffffff',
            },
            {
              text: '边防检查',
              x: AIRPORT.officer.x,
              y: 2.7,
              z: AIRPORT.border.z0 - 0.4,
              w: 2.2,
              h: 0.5,
              bg: '#2f7a52',
              fg: '#ffffff',
              border: '#ffe7a3',
            },
          ],
          font,
        );
      },
      propGroups: () => ({}),
      characterProps: (who, material) => {
        const g = group(material, (b) => {
          if (who === 'officer') {
            b.cyl('navy', 0, 2.25, 0, 0.42, 0.16, 16);
            b.box('gold', 0, 2.3, 0.4, 0.36, 0.05, 0.12);
          }
          if (who === 'airStaff') b.box('brand', 0, 1.42, 0.2, 0.42, 0.1, 0.12);
          if (who === 'simStaff') b.box('brand', 0, 1.0, 0.24, 0.5, 0.6, 0.04);
          if (who === 'guest1') {
            b.box('primary', 0.62, 0.62, -0.25, 0.32, 0.82, 0.58);
            b.box('post', 0.62, 1.08, -0.25, 0.06, 0.12, 0.22);
          }
        });
        if (who !== 'you') return { group: g };
        const suitcase = group(material, (b) => {
          b.box('brand', 0.62, 0.62, -0.25, 0.32, 0.82, 0.58);
          b.box('post', 0.62, 1.08, -0.25, 0.06, 0.12, 0.22);
        });
        const boardingPass = group(material, (b) =>
          b.box('frame', -0.55, 0.78, 0.2, 0.2, 0.02, 0.12),
        );
        const dollars = group(material, (b) => b.box('leaf', 0.55, 0.8, 0.22, 0.18, 0.03, 0.09));
        const phone = group(material, (b) => b.box('navy', 0.5, 0.95, 0.28, 0.08, 0.16, 0.02));
        const held = { suitcase, boardingPass, dollars, phone };
        for (const h of Object.values(held)) {
          h.visible = false;
          g.add(h);
        }
        return { group: g, held };
      },
      extras: [],
      timing: (move) =>
        move === 'checkBag'
          ? { wait: 1000 }
          : move === 'pocketCash' || move === 'newSim'
            ? { wait: 700 }
            : {},
    }
  : null;
