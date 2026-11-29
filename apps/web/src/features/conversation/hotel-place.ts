/** 022 V26-61 — the hotel lobby drawn as a topic place of the shared 3D story engine. */
import { HOTEL_ROOM } from '@sat/shared';
import {
  HOTEL_FIGURES,
  HOTEL_WALL_H,
  buildHotelOutside,
  buildLobby,
  hotelProps,
  hotelSigns,
} from './hotel-art';
import type { PlaceArt } from './story-place';

export const HOTEL_ART: PlaceArt = {
  room: HOTEL_ROOM,
  wallH: HOTEL_WALL_H,
  figures: HOTEL_FIGURES,
  walkers: ['you'],
  sitters: ['guest1'],
  crowd: ['guest1', 'bellboy'],
  fixed: ['reception', 'bellboy'],
  companion: null,
  friendNear: {},
  seats: {},
  movers: ['you'],
  build(b) {
    buildLobby(b);
    buildHotelOutside(b);
  },
  signs: hotelSigns,
  propGroups: () => ({}),
  characterProps: hotelProps,
  extras: [],
  // the lift ride: the lobby dims and comes back while the HV is upstairs (§7 "Đoạn nối")
  timing: (move) => (move === 'liftUp' || move === 'liftDown' ? { wait: 2000, fade: true } : {}),
};
