/**
 * 022 V26-61 — topic 5 "Đi lại & hỏi đường" in 3D (spec §7 #5): an open-air street corner — the back sidewalk with the
 * bus shelter, the signpost and the metro entrance "地铁" with its stairs going down, the street with a zebra crossing and a
 * yellow taxi waiting, the front sidewalk; shophouses along the back, street lamps and trees. The taxi ride is a fade.
 */
import { TOPIC_STORIES, TRAVEL } from '@sat/shared';
import { type Builder, lamp } from '../village/city-art';
import { figure, group, pot, signs, slab } from './art-kit';
import type { PlaceArt } from './story-place';

const room = TOPIC_STORIES.find((t) => t.def.topic === 'di-lai')?.room;
const FACADE_H = 4.0;

function build(b: Builder): void {
  const { x0, x1, z0, z1 } = TRAVEL.box;
  const st = TRAVEL.street;
  // sidewalks, the street with kerbs, lane dashes and the zebra crossing
  b.box('paving@paving', 0, -0.09, 0, 90, 0.1, 70, 0, 1);
  b.box('roof5@cobble', 0, -0.04, (st.z0 + st.z1) / 2, 90, 0.06, st.z1 - st.z0, 0, 1);
  for (const z of [st.z0, st.z1]) b.box('kerb', 0, 0.0, z, 90, 0.08, 0.16);
  for (let x = -40; x < 40; x += 2.2)
    if (x < -0.4 || x > 2.4) b.box('frame', x, -0.005, (st.z0 + st.z1) / 2, 1.2, 0.01, 0.12);
  for (let i = 0; i < 6; i++)
    b.box('frame', 0.15 + i * 0.35, -0.004, (st.z0 + st.z1) / 2, 0.2, 0.01, st.z1 - st.z0 - 0.3);
  // the shophouses along the back: walls, shop windows, awnings, upper windows
  const walls = ['wall1', 'wall2', 'wall3', 'wall6', 'wall7'];
  for (let i = 0, x = x0 - 4; x < x1 + 4; i++) {
    const w = 3.6 + (i % 3) * 0.6;
    const cx = x + w / 2;
    const fz = z0 - 0.2;
    b.box(walls[i % walls.length] as string, cx, FACADE_H / 2, fz - 2.5, w - 0.1, FACADE_H, 5);
    b.box('roof5', cx, FACADE_H + 0.05, fz - 2.5, w, 0.1, 5.1);
    b.box('glass', cx - w * 0.1, 0.9, fz + 0.01, w * 0.5, 1.2, 0.03);
    b.box('door', cx + w * 0.3, 0.6, fz + 0.02, 0.6, 1.1, 0.03);
    b.box(i % 2 ? 'awning' : 'roof4', cx, 1.75, fz + 0.35, w * 0.9, 0.06, 0.7);
    for (const u of [-0.25, 0.25]) b.box('glass', cx + u * w, 2.9, fz + 0.01, 0.7, 0.7, 0.02);
    x += w;
  }
  // the bus shelter: roof, glass back, bench, the bus-stop sign
  const sh = TRAVEL.shelter;
  b.box('glass', (sh.x0 + sh.x1) / 2, 1.1, sh.z0 + 0.05, sh.x1 - sh.x0, 2.0, 0.04);
  b.box(
    'roof5',
    (sh.x0 + sh.x1) / 2,
    2.25,
    (sh.z0 + sh.z1) / 2,
    sh.x1 - sh.x0 + 0.3,
    0.08,
    sh.z1 - sh.z0 + 0.4,
  );
  for (const x of [sh.x0, sh.x1]) b.box('post', x, 1.1, sh.z1, 0.06, 2.2, 0.06);
  b.box('wood', (sh.x0 + sh.x1) / 2, 0.45, sh.z0 + 0.35, sh.x1 - sh.x0 - 0.4, 0.06, 0.4);
  b.cyl('post', sh.x1 + 0.4, 0, sh.z1 + 0.2, 0.04, 2.2, 8);
  b.cyl('primary', sh.x1 + 0.4, 2.0, sh.z1 + 0.2, 0.26, 0.05, 16);
  // the yellow taxi at the kerb: body, cabin, windows, wheels, the TAXI light
  const tx = TRAVEL.taxi;
  const cx = (tx.x0 + tx.x1) / 2;
  const cz = (tx.z0 + tx.z1) / 2;
  b.box('gold', cx, 0.42, cz, tx.x1 - tx.x0, 0.5, tx.z1 - tx.z0 - 0.2);
  b.box('gold', cx - 0.1, 0.85, cz, 1.6, 0.4, tx.z1 - tx.z0 - 0.3);
  b.box('glass', cx - 0.1, 0.86, cz + (tx.z1 - tx.z0 - 0.3) / 2 + 0.01, 1.4, 0.3, 0.02);
  for (const s of [-1, 1]) b.box('glass', cx + s * 0.82, 0.86, cz, 0.02, 0.3, 1.0);
  for (const s of [-1, 1])
    for (const u of [-1, 1]) b.cyl('post', cx + s * 1.0, 0.0, cz + u * 0.62, 0.22, 0.12, 12);
  b.box('frame', cx - 0.1, 1.12, cz, 0.4, 0.12, 0.2);
  // the metro entrance: low walls with railings, the stairs going down, a canopy
  const m = TRAVEL.metro;
  b.box('stone', m.x0 + 0.1, 0.5, (m.z0 + m.z1) / 2, 0.2, 1.0, m.z1 - m.z0);
  b.box('stone', m.x1 - 0.1, 0.5, (m.z0 + m.z1) / 2, 0.2, 1.0, m.z1 - m.z0);
  b.box('stone', (m.x0 + m.x1) / 2, 0.5, m.z0 + 0.1, m.x1 - m.x0, 1.0, 0.2);
  for (let i = 0; i < 7; i++)
    b.box(
      i % 2 ? 'stone' : 'kerb',
      (m.x0 + m.x1) / 2,
      -0.06 - i * 0.12,
      m.z1 - 0.3 - i * 0.28,
      m.x1 - m.x0 - 0.4,
      0.06,
      0.28,
    );
  b.box(
    'post',
    (m.x0 + m.x1) / 2,
    2.3,
    (m.z0 + m.z1) / 2,
    m.x1 - m.x0 + 0.4,
    0.1,
    m.z1 - m.z0 + 0.4,
  );
  for (const x of [m.x0, m.x1]) b.box('post', x, 1.15, m.z1, 0.08, 2.3, 0.08);
  // the signpost with arrow boards
  const sp = TRAVEL.signpost;
  b.cyl('post', (sp.x0 + sp.x1) / 2, 0, (sp.z0 + sp.z1) / 2, 0.05, 2.4, 8);
  for (const [y, c, d] of [
    [1.6, 'leaf', 1],
    [1.9, 'primary', -1],
    [2.2, 'gold', 1],
  ] as const)
    b.box(c, (sp.x0 + sp.x1) / 2 + d * 0.35, y, (sp.z0 + sp.z1) / 2, 0.7, 0.2, 0.04);
  // lamps and trees along the sidewalks
  for (const x of [-10, -3.4, 4.8]) lamp(b, x, -1.7, -0.04);
  for (const x of [-6.5, 9.5]) lamp(b, x, 3.1, -0.04);
  pot(b, -9.6, 4.9, 1.2);
  pot(b, 9.8, -1.8, 1.1);
  slab(b, 'trim', { x0: x0, x1: x1, z0: z1 - 0.1, z1: z1 }, -0.04, 0.02);
}

export const TRAVEL_ART: PlaceArt | null = room
  ? {
      room,
      wallH: FACADE_H,
      figures: {
        passerby: figure('female', 'light', 'long', 'brown', 'sweater', 'skirt', 'boots'),
        driver: figure('male', 'tan', 'side', 'black', 'shirt', 'pants', 'leather'),
        metroStaff: figure('male', 'light', 'spiky', 'black', 'jacket', 'pants', 'leather'),
        guest1: figure('female', 'golden', 'bob', 'black', 'hoodie', 'pants', 'sneakers'),
        guest2: figure('male', 'rosy', 'side', 'brown', 'tee', 'shorts', 'sneakers', 'glasses'),
      },
      walkers: ['you', 'passerby'],
      sitters: [],
      crowd: ['guest1', 'guest2'],
      hidden: [],
      fixed: ['driver', 'metroStaff', 'guest1', 'guest2'],
      companion: null,
      friendNear: {},
      seats: {},
      movers: ['you', 'passerby'],
      build,
      signs: (font) =>
        signs(
          [
            {
              text: '地铁',
              x: (TRAVEL.metro.x0 + TRAVEL.metro.x1) / 2,
              y: 2.65,
              z: TRAVEL.metro.z1 + 0.25,
              w: 1.4,
              h: 0.55,
              bg: '#0d2a78',
              fg: '#ffffff',
              border: '#3fb6ec',
            },
            {
              text: '出租车',
              x: 3.1,
              y: 1.6,
              z: 3.0,
              w: 1.2,
              h: 0.36,
              bg: '#e9b949',
              fg: '#2b2a26',
            },
          ],
          font,
        ),
      propGroups: (material) => ({
        // the taxi's back door standing open for the HV
        taxiDoor: group(material, (b) => b.box('gold', 3.0, 0.62, 2.15, 0.9, 0.5, 0.05, 0.6)),
      }),
      characterProps: (who, material) => ({
        group: group(material, (b) => {
          if (who === 'passerby') b.box('brand', 0.42, 0.85, 0, 0.12, 0.45, 0.32);
          if (who === 'driver') b.cyl('post', 0, 2.25, 0, 0.42, 0.14, 16);
          if (who === 'metroStaff') {
            b.cyl('navy', 0, 2.25, 0, 0.42, 0.16, 16);
            b.box('gold', 0, 2.3, 0.4, 0.36, 0.05, 0.12);
          }
        }),
      }),
      extras: [],
      timing: (move) => (move === 'rideToMetro' ? { wait: 2200, fade: true } : {}),
    }
  : null;
