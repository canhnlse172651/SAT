/**
 * 022 V26-61 — topic 3 "Siêu thị & chợ" in 3D (spec §7 #3): the supermarket hall with the glass door, three aisles of
 * stocked shelves, the milk fridge along the back wall, the market corner with a striped fruit stall (apples), the cash
 * desk with its register by the door and the trolleys; the HV carries a basket (milk goes in, then a bag of apples).
 */
import { MARKET, TOPIC_STORIES } from '@sat/shared';
import type { Builder } from '../village/city-art';
import { counter, figure, group, pot, shell, sidewalk, signs, slab } from './art-kit';
import type { PlaceArt } from './story-place';

const room = TOPIC_STORIES.find((t) => t.def.topic === 'sieu-thi-cho')?.room;
const GOODS = ['brand', 'gold', 'primary', 'leaf', 'awning', 'roof4', 'flower3', 'wall3'];

function build(b: Builder): void {
  shell(b, MARKET.box, MARKET.door, {
    floor: 'frame@tiles',
    back: 'wall5',
    side: 'wall1',
    front: 'wall1',
    wainscot: 'stone',
  });
  // the aisles: shelves of three levels full of coloured goods
  MARKET.shelves.forEach((s, si) => {
    slab(b, 'stone', s, 0, 0.12);
    for (let lvl = 0; lvl < 3; lvl++) {
      slab(b, 'frame', { ...s }, 0.12 + lvl * 0.45, 0.05);
      const n = Math.floor((s.x1 - s.x0) / 0.5);
      for (let i = 0; i < n; i++)
        b.box(
          GOODS[(i + lvl + si * 3) % GOODS.length] as string,
          s.x0 + 0.25 + i * 0.5,
          0.32 + lvl * 0.45,
          (s.z0 + s.z1) / 2,
          0.38,
          0.32,
          0.3,
        );
    }
    for (const x of [s.x0, s.x1]) b.box('post', x, 0.7, (s.z0 + s.z1) / 2, 0.06, 1.4, 0.42);
  });
  // the milk fridge: glass front, lit, rows of bottles
  slab(b, 'frame', MARKET.fridge, 0, 2.0);
  b.box(
    'glass',
    (MARKET.fridge.x0 + MARKET.fridge.x1) / 2,
    1.05,
    MARKET.fridge.z1 + 0.02,
    5.0,
    1.7,
    0.03,
  );
  b.box(
    'flat:lamp',
    (MARKET.fridge.x0 + MARKET.fridge.x1) / 2,
    1.95,
    MARKET.fridge.z1 + 0.03,
    5.0,
    0.06,
    0.02,
  );
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 12; i++)
      b.cyl(
        'frame',
        MARKET.fridge.x0 + 0.3 + i * 0.42,
        0.35 + r * 0.55,
        MARKET.fridge.z1 - 0.25,
        0.08,
        0.32,
        8,
      );
  // the market corner: a fruit stall with a striped awning and crates of apples, oranges and bananas
  const st = MARKET.stall;
  slab(b, 'wood', st, 0, 0.8);
  const crates = ['roof1', 'flower3', 'gold'];
  for (let i = 0; i < 6; i++) {
    const x = st.x0 + 0.4 + i * 0.65;
    b.box('timber', x, 0.85, (st.z0 + st.z1) / 2, 0.58, 0.12, 0.9);
    for (let k = 0; k < 4; k++)
      b.sphere(
        crates[i % 3] as string,
        x - 0.15 + (k % 2) * 0.3,
        0.98,
        (st.z0 + st.z1) / 2 - 0.2 + Math.floor(k / 2) * 0.4,
        0.13,
      );
  }
  for (const x of [st.x0, st.x1]) b.box('post', x, 1.2, st.z0, 0.06, 2.4, 0.06);
  for (let i = 0; i < 8; i++)
    b.box(
      i % 2 ? 'awning2' : 'awning',
      st.x0 + 0.26 + i * 0.52,
      2.35,
      st.z0 + 0.4,
      0.52,
      0.06,
      1.1,
    );
  // the cash desk with its register and conveyor
  counter(b, MARKET.counter, 'roof4', 'stone', 'frame', 0.9);
  b.box('post', MARKET.counter.x0 + 0.5, 1.1, MARKET.counter.z0 + 0.2, 0.4, 0.3, 0.3);
  b.box(
    'post',
    (MARKET.counter.x0 + MARKET.counter.x1) / 2 + 0.3,
    0.95,
    (MARKET.counter.z0 + MARKET.counter.z1) / 2,
    1.0,
    0.02,
    0.5,
  );
  // the trolleys by the door
  for (let i = 0; i < 3; i++) {
    const z = MARKET.carts.z0 + 0.3 + i * 0.5;
    b.box('stone', 8.1, 0.55, z, 1.1, 0.5, 0.05);
    b.box('stone', 8.1, 0.3, z, 1.1, 0.04, 0.4);
  }
  pot(b, -8.3, 4.3, 1.0);
  pot(b, 1.6, 4.3, 0.9);
}

function props(who: string, material: Parameters<PlaceArt['characterProps']>[1]) {
  const g = group(material, (b) => {
    if (who === 'staff' || who === 'seller')
      b.box(who === 'seller' ? 'roof3' : 'leaf', 0, 0.75, 0.27, 0.56, 0.6, 0.05);
    if (who === 'seller') b.cyl('awning', 0, 2.2, 0, 0.45, 0.18, 16);
    if (who === 'cashier') b.box('roof4', 0, 1.1, 0.27, 0.6, 0.3, 0.05);
    if (who === 'guest1') {
      b.box('stone', 0, 0.55, 0.8, 0.9, 0.5, 0.6);
      b.box('brand', -0.1, 0.65, 0.8, 0.3, 0.3, 0.3);
    }
  });
  if (who !== 'you') return { group: g };
  const basket = group(material, (b) => {
    b.box('awning', 0.62, 0.62, 0.1, 0.4, 0.26, 0.3);
    b.box('post', 0.62, 0.85, 0.1, 0.04, 0.24, 0.3);
  });
  const milk = group(material, (b) => b.box('frame', 0.62, 0.8, 0.1, 0.14, 0.22, 0.1));
  const apples = group(material, (b) => {
    b.box('wall5', -0.62, 0.6, 0.05, 0.3, 0.32, 0.22);
    b.sphere('roof1', -0.62, 0.82, 0.05, 0.1);
  });
  for (const h of [basket, milk, apples]) {
    h.visible = false;
    g.add(h);
  }
  return { group: g, held: { basket, milk, apples } };
}

export const MARKET_ART: PlaceArt | null = room
  ? {
      room,
      wallH: 2.8,
      figures: {
        staff: figure('female', 'light', 'bun', 'black', 'shirt', 'pants', 'sneakers'),
        seller: figure('male', 'tan', 'spiky', 'black', 'tee', 'pants', 'sandals'),
        cashier: figure('female', 'rosy', 'bob', 'brown', 'shirt', 'skirt', 'leather'),
        guest1: figure('male', 'golden', 'side', 'brown', 'jacket', 'pants', 'sneakers'),
        guest2: figure('female', 'light', 'long', 'black', 'sweater', 'flare', 'boots'),
      },
      walkers: ['you'],
      sitters: [],
      crowd: ['guest1', 'guest2'],
      hidden: [],
      fixed: ['staff', 'seller', 'cashier', 'guest1', 'guest2'],
      companion: null,
      friendNear: {},
      seats: {},
      movers: ['you'],
      build(b) {
        build(b);
        sidewalk(b, MARKET.box, 33);
      },
      signs: (font) =>
        signs(
          [
            {
              text: '超市',
              x: 0,
              y: 2.25,
              z: MARKET.box.z0 + 0.02,
              w: 1.8,
              h: 0.6,
              bg: '#c0362c',
              fg: '#ffe7a3',
              border: '#e9b949',
            },
            {
              text: '水果',
              x: 5.5,
              y: 2.75,
              z: MARKET.stall.z0 - 0.4,
              w: 1.2,
              h: 0.45,
              bg: '#2f7a52',
              fg: '#fff7ec',
            },
          ],
          font,
        ),
      propGroups: () => ({}),
      characterProps: props,
      extras: [],
      timing: (move) =>
        move === 'takeMilk' ? { wait: 900 } : move === 'getApples' ? { wait: 1100 } : {},
    }
  : null;
