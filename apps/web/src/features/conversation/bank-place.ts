/**
 * 022 V26-61 — topic 7 "Ngân hàng & bưu điện" in 3D (spec §7 #7): the bank hall with two glass-screened counters "银行",
 * the queue-ticket machine, a row of waiting chairs, and next to it the green post-office counter "邮局" with its scale
 * and a mailbox; outside steps and columns in front of the door, an ATM and a green mailbox.
 */
import { BANK, TOPIC_STORIES } from '@sat/shared';
import type { Builder } from '../village/city-art';
import { counter, figure, group, pot, shell, sidewalk, signs, slab } from './art-kit';
import type { PlaceArt } from './story-place';

const room = TOPIC_STORIES.find((t) => t.def.topic === 'ngan-hang-buu-dien')?.room;

function build(b: Builder): void {
  shell(b, BANK.box, BANK.door, {
    floor: 'stone@tiles',
    back: 'wall5',
    side: 'wall1',
    front: 'wall1',
    wainscot: 'timber',
  });
  // the bank counters: wooden body, glass screens with a gap, a divider
  const bc = BANK.bankCounter;
  counter(b, bc, 'timber', 'stone', 'gold', 1.0);
  for (const x of [BANK.teller.x, BANK.teller2.x]) {
    b.box('glass', x, 1.55, bc.z1 - 0.05, 2.2, 0.9, 0.03);
    b.box('frame', x, 2.02, bc.z1 - 0.05, 2.3, 0.06, 0.06);
  }
  b.box(
    'timber',
    (BANK.teller.x + BANK.teller2.x) / 2,
    1.5,
    (bc.z0 + bc.z1) / 2,
    0.08,
    1.0,
    bc.z1 - bc.z0,
  );
  // the post-office counter: green, a parcel scale, parcels behind, the mailbox
  const pc = BANK.postCounter;
  counter(b, pc, 'leaf', 'stone', 'frame', 1.0);
  b.box('post', pc.x0 + 0.8, 1.12, (pc.z0 + pc.z1) / 2, 0.5, 0.06, 0.5);
  b.box('frame', pc.x0 + 0.8, 1.06, (pc.z0 + pc.z1) / 2, 0.3, 0.06, 0.3);
  for (let i = 0; i < 5; i++)
    b.box(
      i % 2 ? 'wood' : 'wall3',
      pc.x0 + 0.8 + i * 1.0,
      0.35 + (i % 2) * 0.2,
      -4.6,
      0.7,
      0.5,
      0.5,
    );
  b.box('leaf', pc.x1 + 0.7, 0.6, -2.3, 0.6, 1.2, 0.5);
  b.box('post', pc.x1 + 0.7, 1.0, -2.04, 0.36, 0.06, 0.02);
  // the queue-ticket machine
  slab(b, 'primary', BANK.ticket, 0, 1.3);
  b.box(
    'flat:lamp',
    (BANK.ticket.x0 + BANK.ticket.x1) / 2,
    1.1,
    BANK.ticket.z0 - 0.01,
    0.4,
    0.3,
    0.02,
  );
  // the waiting chairs
  for (const ch of BANK.chairs) {
    slab(b, 'navy', ch, 0.32, 0.08);
    b.box('navy', (ch.x0 + ch.x1) / 2, 0.62, ch.z1 - 0.05, ch.x1 - ch.x0, 0.5, 0.08);
    for (const x of [ch.x0 + 0.2, ch.x1 - 0.2])
      b.box('post', x, 0.16, (ch.z0 + ch.z1) / 2, 0.06, 0.32, 0.3);
  }
  pot(b, -8.3, 4.3, 1.0);
  pot(b, 8.3, 4.3, 1.0);
}

/** Outside: the steps and the columns in front of the door, an ATM and a green mailbox on the sidewalk. */
function front(b: Builder): void {
  const z = BANK.box.z1;
  for (let i = 0; i < 3; i++)
    b.box('stone', BANK.door.x, -0.06 + i * 0.0, z + 0.6 + i * 0.4, 4.0 - i * 0.4, 0.12, 0.4);
  for (const s of [-1, 1]) {
    b.cyl('frame', BANK.door.x + s * 2.2, -0.04, z + 0.9, 0.2, 2.6, 14);
    b.box('frame', BANK.door.x + s * 2.2, 2.6, z + 0.9, 0.5, 0.15, 0.5);
  }
  b.box('stone', 5.5, 0.8, z + 1.0, 0.8, 1.6, 0.5);
  b.box('post', 5.5, 1.1, z + 1.26, 0.5, 0.4, 0.02);
  b.box('leaf', -5.5, 0.55, z + 1.0, 0.6, 1.1, 0.5);
  b.box('post', -5.5, 0.95, z + 1.26, 0.36, 0.06, 0.02);
}

export const BANK_ART: PlaceArt | null = room
  ? {
      room,
      wallH: 2.8,
      figures: {
        teller: figure('male', 'light', 'side', 'black', 'shirt', 'pants', 'leather', 'tie'),
        teller2: figure('female', 'light', 'bun', 'black', 'vest', 'skirt', 'leather'),
        clerk: figure('female', 'tan', 'bob', 'black', 'shirt', 'pants', 'sneakers'),
        guest1: figure('male', 'golden', 'spiky', 'brown', 'jacket', 'pants', 'sneakers'),
        guest2: figure('female', 'rosy', 'long', 'brown', 'sweater', 'skirt', 'boots'),
      },
      walkers: ['you'],
      sitters: ['you', 'guest2'],
      crowd: ['guest1', 'guest2', 'teller2'],
      hidden: [],
      fixed: ['teller', 'teller2', 'clerk', 'guest1', 'guest2'],
      companion: null,
      friendNear: {},
      seats: { chairs: { you: { x: -3.0, z: 1.15, heading: Math.PI } } },
      movers: ['you'],
      build(b) {
        build(b);
        sidewalk(b, BANK.box, 37);
        front(b);
      },
      signs: (font) =>
        signs(
          [
            {
              text: '银行',
              x: -7.4,
              y: 2.3,
              z: BANK.box.z0 + 0.02,
              w: 1.6,
              h: 0.6,
              bg: '#a01e18',
              fg: '#ffe7a3',
              border: '#e9b949',
            },
            {
              text: '邮局',
              x: 4.6,
              y: 2.3,
              z: BANK.box.z0 + 0.02,
              w: 1.6,
              h: 0.6,
              bg: '#2f7a52',
              fg: '#ffffff',
              border: '#ffe7a3',
            },
          ],
          font,
        ),
      propGroups: () => ({}),
      characterProps: (who, material) => {
        const g = group(material, (b) => {
          if (who === 'clerk') b.box('leaf', 0, 0.9, 0.24, 0.62, 0.9, 0.06);
        });
        if (who !== 'you') return { group: g };
        const ticket = group(material, (b) => b.box('frame', 0.55, 0.75, 0.2, 0.12, 0.02, 0.18));
        const gift = group(material, (b) => {
          b.box('brand', 0, 0.85, 0.45, 0.5, 0.36, 0.36);
          b.box('gold', 0, 0.85, 0.45, 0.52, 0.06, 0.38);
        });
        for (const h of [ticket, gift]) {
          h.visible = false;
          g.add(h);
        }
        return { group: g, held: { ticket, gift } };
      },
      extras: [],
      timing: (move) =>
        move === 'takeTicket' ? { wait: 800 } : move === 'sitChairs' ? { wait: 500 } : {},
    }
  : null;
