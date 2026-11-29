/** 022 V26-61 / V26-64 — the 3D pictures of topics 3 – 9 (lazy chunk, loaded with story-scene.ts). */
import type { ConvTopicId } from '@sat/shared';
import { AIRPORT_ART } from './airport-place';
import { BANK_ART } from './bank-place';
import { CLINIC_ART } from './clinic-place';
import { DRINKS_ART } from './drinks-place';
import { MARKET_ART } from './market-place';
import { STATION_ART } from './station-place';
import { TRAVEL_ART } from './travel-place';
import type { PlaceArt } from './story-place';

const all: [ConvTopicId, PlaceArt | null][] = [
  ['sieu-thi-cho', MARKET_ART],
  ['tra-sua-ca-phe', DRINKS_ART],
  ['di-lai', TRAVEL_ART],
  ['benh-vien', CLINIC_ART],
  ['ngan-hang-buu-dien', BANK_ART],
  ['ga-tau-san-bay', STATION_ART],
  ['san-bay', AIRPORT_ART],
];

export const TOPIC_ARTS: Readonly<Partial<Record<ConvTopicId, PlaceArt>>> = Object.fromEntries(
  all.filter((e): e is [ConvTopicId, PlaceArt] => e[1] !== null),
);
