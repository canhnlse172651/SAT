/**
 * 022 V26-61 — topic 6 "Bệnh viện & nhà thuốc" in 3D (spec §7 #6): the hospital hall with the registration desk "挂号",
 * rows of waiting benches with patients, the open-fronted consulting room (doctor's desk, examination bed, the light over
 * its door that turns on when the HV is called), the pharmacy counter with the green cross "药店" and medicine shelves;
 * outside an ambulance on the sidewalk.
 */
import { CLINIC, TOPIC_STORIES } from '@sat/shared';
import type { Builder } from '../village/city-art';
import { counter, figure, group, pot, shell, sidewalk, signs, slab } from './art-kit';
import type { PlaceArt } from './story-place';

const room = TOPIC_STORIES.find((t) => t.def.topic === 'benh-vien')?.room;

function build(b: Builder): void {
  shell(b, CLINIC.box, CLINIC.door, {
    floor: 'frame@tiles',
    back: 'wall6',
    side: 'wall5',
    front: 'wall5',
    wainscot: 'roof4',
  });
  counter(b, CLINIC.register, 'frame', 'stone', 'roof4', 1.0);
  b.box('post', CLINIC.register.x0 + 1.0, 1.25, CLINIC.register.z0 + 0.25, 0.5, 0.32, 0.05);
  // the pharmacy: counter, shelves of medicine on the back wall
  counter(b, CLINIC.pharmacy, 'frame', 'stone', 'leaf', 1.0);
  for (let lvl = 0; lvl < 3; lvl++) {
    b.box(
      'frame',
      (CLINIC.pharmacy.x0 + CLINIC.pharmacy.x1) / 2,
      0.8 + lvl * 0.5,
      -4.82,
      3.6,
      0.04,
      0.3,
    );
    for (let i = 0; i < 8; i++)
      b.box(
        ['leaf', 'awning2', 'roof4', 'brand'][(i + lvl) % 4] as string,
        -0.2 + i * 0.45,
        0.95 + lvl * 0.5,
        -4.82,
        0.3,
        0.24,
        0.2,
      );
  }
  // the consulting room: partition, desk with a screen, chair, examination bed with a pillow, the light over its door
  slab(b, 'wall5', CLINIC.partition, 0, 2.6);
  slab(b, 'timber', CLINIC.desk, 0.7, 0.06);
  for (const x of [CLINIC.desk.x0 + 0.1, CLINIC.desk.x1 - 0.1])
    b.box('post', x, 0.35, (CLINIC.desk.z0 + CLINIC.desk.z1) / 2, 0.06, 0.7, 0.6);
  b.box('post', CLINIC.desk.x0 + 0.5, 1.0, CLINIC.desk.z0 + 0.15, 0.5, 0.36, 0.04);
  slab(b, 'stone', CLINIC.bed, 0, 0.55);
  slab(b, 'frame', { ...CLINIC.bed, z0: CLINIC.bed.z0 + 0.1 }, 0.55, 0.08);
  b.box('wall6', (CLINIC.bed.x0 + CLINIC.bed.x1) / 2, 0.7, CLINIC.bed.z0 + 0.3, 0.7, 0.12, 0.4);
  b.box('post', 5.4, 2.65, -1.35, 0.5, 0.18, 0.08);
  // waiting benches
  for (const bn of CLINIC.benches) {
    slab(b, 'roof4', bn, 0.3, 0.08);
    b.box('roof4', (bn.x0 + bn.x1) / 2, 0.6, bn.z1 - 0.05, bn.x1 - bn.x0, 0.5, 0.08);
    for (const x of [bn.x0 + 0.2, bn.x1 - 0.2])
      b.box('post', x, 0.15, (bn.z0 + bn.z1) / 2, 0.06, 0.3, 0.3);
  }
  pot(b, -8.3, 4.3, 1.0);
  pot(b, 8.3, 4.3, 1.0);
}

/** The ambulance parked on the sidewalk outside. */
function ambulance(b: Builder): void {
  const x = 13.2;
  const z = 2.0;
  b.box('frame', x, 0.75, z, 1.6, 1.2, 3.4);
  b.box('frame', x, 0.55, z + 2.0, 1.6, 0.8, 0.9);
  b.box('glass', x, 0.85, z + 2.4, 1.4, 0.4, 0.04);
  b.box('brand', x, 0.95, z, 1.62, 0.18, 3.42);
  b.box('brand', x, 1.42, z - 0.4, 0.12, 0.5, 0.5);
  b.box('brand', x, 1.42, z - 0.4, 0.5, 0.12, 0.12);
  b.box('primary', x, 1.4, z + 1.4, 0.8, 0.12, 0.25);
  for (const s of [-1, 1])
    for (const u of [-1, 1]) b.cyl('post', x + s * 0.8, 0.0, z + u * 1.1, 0.25, 0.12, 12);
}

export const CLINIC_ART: PlaceArt | null = room
  ? {
      room,
      wallH: 2.8,
      figures: {
        clerk: figure('female', 'light', 'bun', 'black', 'shirt', 'pants', 'leather'),
        doctor: figure('male', 'light', 'side', 'black', 'shirt', 'pants', 'leather', 'glasses'),
        pharmacist: figure('female', 'rosy', 'bob', 'brown', 'shirt', 'skirt', 'leather'),
        guest1: figure('male', 'tan', 'spiky', 'black', 'hoodie', 'pants', 'sneakers'),
        guest2: figure('female', 'golden', 'long', 'brown', 'sweater', 'flare', 'boots'),
      },
      walkers: ['you'],
      sitters: ['you', 'guest1', 'guest2'],
      crowd: ['guest1', 'guest2'],
      hidden: [],
      fixed: ['clerk', 'doctor', 'pharmacist', 'guest1', 'guest2'],
      companion: null,
      friendNear: {},
      seats: { bench: { you: { x: -3.2, z: 1.25, heading: Math.PI } } },
      movers: ['you'],
      build(b) {
        build(b);
        sidewalk(b, CLINIC.box, 36);
        ambulance(b);
      },
      signs: (font) =>
        signs(
          [
            {
              text: '挂号',
              x: -7.8,
              y: 2.2,
              z: CLINIC.box.z0 + 0.02,
              w: 1.4,
              h: 0.55,
              bg: '#0d2a78',
              fg: '#ffffff',
              border: '#3fb6ec',
            },
            {
              text: '✚ 药店',
              x: 1.6,
              y: 2.3,
              z: CLINIC.box.z0 + 0.02,
              w: 1.8,
              h: 0.55,
              bg: '#2f7a52',
              fg: '#ffffff',
            },
            {
              text: '诊室',
              x: 6.7,
              y: 2.4,
              z: CLINIC.box.z0 + 0.02,
              w: 1.1,
              h: 0.42,
              bg: '#f6efe4',
              fg: '#0d2a78',
              border: '#0d2a78',
            },
          ],
          font,
        ),
      propGroups: (material) => ({
        lampOn: group(material, (b) => b.box('flat:lamp', 5.4, 2.65, -1.3, 0.46, 0.14, 0.04)),
      }),
      characterProps: (who, material) => ({
        group: group(material, (b) => {
          if (who === 'doctor' || who === 'pharmacist') {
            b.box('frame', 0, 0.9, 0.24, 0.64, 0.9, 0.06);
            if (who === 'pharmacist') b.box('leaf', 0.16, 1.15, 0.28, 0.12, 0.12, 0.02);
          }
          if (who === 'doctor') b.cyl('post', -0.12, 1.1, 0.28, 0.12, 0.03, 10);
          if (who === 'clerk') b.box('roof4', 0, 0.9, 0.24, 0.62, 0.9, 0.06);
        }),
      }),
      extras: [],
      timing: (move) =>
        move === 'clinicLight' ? { wait: 900 } : move === 'sitBench' ? { wait: 500 } : {},
    }
  : null;
