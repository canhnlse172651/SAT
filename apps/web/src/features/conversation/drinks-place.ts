/**
 * 022 V26-61 — topic 4 "Trà sữa & cà phê" in 3D (spec §7 #4): a milk-tea and coffee shop with the order counter and its
 * menu board "奶茶 · 咖啡", the brewing bar with the coffee machine, the pickup counter, three small tables (one is yours)
 * with guests, and outside a terrace with parasols. The milk tea and the coffee appear on the counter / your table.
 */
import { DRINKS, TOPIC_STORIES } from '@sat/shared';
import type { Builder } from '../village/city-art';
import { counter, figure, group, pot, shell, sidewalk, signs, slab } from './art-kit';
import type { PlaceArt } from './story-place';

const room = TOPIC_STORIES.find((t) => t.def.topic === 'tra-sua-ca-phe')?.room;
const SEAT_DX = 0.85;

function cup(b: Builder, x: number, y: number, z: number, key: string): void {
  b.cyl('glass', x, y, z, 0.09, 0.26, 12, 1.15);
  b.cyl(key, x, y + 0.02, z, 0.085, 0.18, 12, 1.12);
  b.cyl('frame', x, y + 0.26, z, 0.1, 0.02, 12);
  b.cyl('roof3', x + 0.03, y + 0.27, z, 0.012, 0.18, 6);
}

function build(b: Builder): void {
  shell(b, DRINKS.box, DRINKS.door, {
    floor: 'wood@tiles',
    back: 'wall2',
    side: 'wall1',
    front: 'wall1',
    wainscot: 'timber',
  });
  counter(b, DRINKS.order, 'timber', 'stone', 'gold', 1.0);
  b.box('post', DRINKS.order.x0 + 0.7, 1.22, DRINKS.order.z0 + 0.25, 0.45, 0.32, 0.05); // till
  // the bar: a back counter with the coffee machine, a grinder and rows of cups
  slab(b, 'timber', DRINKS.bar, 0, 0.95);
  b.box(
    'stone',
    (DRINKS.bar.x0 + DRINKS.bar.x1) / 2,
    0.98,
    (DRINKS.bar.z0 + DRINKS.bar.z1) / 2,
    3.5,
    0.06,
    0.8,
  );
  b.box('stone', -0.2, 1.35, -4.45, 0.9, 0.7, 0.5);
  b.box('post', -0.2, 1.35, -4.19, 0.7, 0.4, 0.02);
  b.cyl('post', 0.8, 1.0, -4.45, 0.14, 0.55, 12);
  for (let i = 0; i < 6; i++) b.cyl('frame', -1.0 + i * 0.5, 1.75, -4.75, 0.08, 0.14, 10);
  b.box('timber', 0.4, 1.68, -4.8, 3.2, 0.05, 0.3);
  counter(b, DRINKS.pickup, 'awning2', 'stone', 'brand', 1.0);
  // tables and chairs; a cup on the other tables
  for (const t of DRINKS.tables) {
    b.cyl('post', t.x, 0, t.z, 0.06, 0.7, 8);
    b.cyl('frame', t.x, 0.7, t.z, 0.5, 0.05, 20);
    for (const s of [-1, 1]) {
      b.box('wood', t.x + s * SEAT_DX, 0.27, t.z, 0.44, 0.06, 0.44);
      b.box('wood', t.x + s * (SEAT_DX + 0.19), 0.52, t.z, 0.06, 0.5, 0.44);
      for (const u of [-1, 1])
        for (const v of [-1, 1])
          b.box('post', t.x + s * SEAT_DX + u * 0.18, 0.13, t.z + v * 0.18, 0.04, 0.26, 0.04);
    }
    if (!t.yours) cup(b, t.x + 0.15, 0.75, t.z, 'wood');
  }
  pot(b, -7.4, 4.3, 1.0);
  pot(b, 7.4, -4.3, 0.9);
}

/** The terrace outside: parasols with small tables on the sidewalk. */
function terrace(b: Builder): void {
  for (const x of [-5, -1, 6.5]) {
    const z = DRINKS.box.z1 + 2.4;
    b.cyl('post', x, -0.04, z, 0.05, 0.72, 8);
    b.cyl('frame', x, 0.68, z, 0.4, 0.05, 16);
    b.cyl('post', x, 0.7, z, 0.025, 1.4, 6);
    b.cone(x === -1 ? 'awning2' : 'awning', x, 1.85, z, 0.85, 0.36, 8, Math.PI / 8);
  }
}

export const DRINKS_ART: PlaceArt | null = room
  ? {
      room,
      wallH: 2.8,
      figures: {
        staff: figure('female', 'light', 'twin', 'brown', 'tee', 'pants', 'sneakers'),
        guest1: figure('male', 'golden', 'side', 'black', 'hoodie', 'pants', 'sneakers'),
        guest2: figure('female', 'rosy', 'long', 'brown', 'sweater', 'skirt', 'boots'),
        guest3: figure('male', 'tan', 'spiky', 'brown', 'shirt', 'shorts', 'sandals', 'glasses'),
      },
      walkers: ['you', 'staff'],
      sitters: ['you', 'guest1', 'guest2', 'guest3'],
      crowd: ['guest1', 'guest2', 'guest3'],
      hidden: [],
      fixed: ['guest1', 'guest2', 'guest3'],
      companion: null,
      friendNear: {},
      seats: {
        table: {
          you: {
            x: (DRINKS.tables[0]?.x ?? 0) - SEAT_DX,
            z: DRINKS.tables[0]?.z ?? 0,
            heading: Math.PI / 2,
          },
        },
      },
      movers: ['you', 'staff'],
      build(b) {
        build(b);
        sidewalk(b, DRINKS.box, 34);
        terrace(b);
      },
      signs: (font) =>
        signs(
          [
            {
              text: '奶茶 · 咖啡',
              x: -6.3,
              y: 2.05,
              z: DRINKS.box.z0 + 0.02,
              w: 2.6,
              h: 0.8,
              bg: '#2b2a26',
              fg: '#f6efe4',
              border: '#e9b949',
            },
            {
              text: '取餐',
              x: 4.4,
              y: 2.1,
              z: DRINKS.box.z0 + 0.02,
              w: 1.1,
              h: 0.42,
              bg: '#c0362c',
              fg: '#ffe7a3',
            },
          ],
          font,
        ),
      propGroups: (material) => {
        const t0 = DRINKS.tables[0] ?? { x: 0, z: 0 };
        return {
          teaOnCounter: group(material, (b) => cup(b, 4.2, 1.06, -2.5, 'wood')),
          teaOnTable: group(material, (b) => cup(b, t0.x - 0.15, 0.75, t0.z, 'wood')),
          coffeeOnTable: group(material, (b) => {
            b.cyl('frame', t0.x + 0.2, 0.75, t0.z + 0.1, 0.08, 0.14, 12);
            b.cyl('roof3', t0.x + 0.2, 0.86, t0.z + 0.1, 0.07, 0.02, 12);
          }),
        };
      },
      characterProps: (who, material) => ({
        group: group(material, (b) => {
          if (who === 'staff') {
            b.box('timber', 0, 0.75, 0.27, 0.56, 0.6, 0.05);
            b.cyl('brand', 0, 2.25, 0, 0.42, 0.14, 16);
            b.box('brand', 0, 2.27, 0.38, 0.4, 0.04, 0.25);
          }
        }),
      }),
      extras: [],
      // moves with walks take the time of the walk; sitting down is a short pause
      timing: (move) => (move === 'sitDown' ? { wait: 500 } : {}),
    }
  : null;
