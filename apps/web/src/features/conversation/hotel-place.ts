/** 022 V26-61 — the hotel lobby drawn as a topic place of the shared 3D story engine. */
import { HOTEL_ROOM } from '@sat/shared';
import {
  HOTEL_FIGURES,
  HOTEL_WALL_H,
  buildCorridor,
  buildHotelOutside,
  buildLobby,
  buildSuite,
  hotelPropGroups,
  hotelProps,
  hotelSigns,
} from './hotel-art';
import type { PlaceArt } from './story-place';

export const HOTEL_ART: PlaceArt = {
  room: HOTEL_ROOM,
  wallH: HOTEL_WALL_H,
  figures: HOTEL_FIGURES,
  walkers: ['you'],
  sitters: ['guest1', 'guest2', 'guest3'],
  crowd: ['guest1', 'guest2', 'guest3', 'bellboy'],
  // the callers of stages 3 – 4 stand on the bedside phone: only their bubble and name show
  hidden: ['receptionPhone', 'roomService'],
  fixed: ['reception', 'bellboy', 'housekeeper', 'receptionPhone', 'roomService'],
  companion: null,
  friendNear: {},
  seats: {},
  movers: ['you', 'housekeeper'],
  build(b) {
    buildLobby(b);
    buildHotelOutside(b);
    buildSuite(b);
    buildCorridor(b);
  },
  signs: hotelSigns,
  propGroups: hotelPropGroups,
  characterProps: hotelProps,
  extras: [],
  // the lift rides and the time jumps dim the place and bring it back (the HV changes area while it is dark)
  timing: (move) => {
    if (move === 'liftUp' || move === 'liftDown') return { wait: 2000, fade: true };
    if (move === 'eveningFalls' || move === 'nightPasses') return { wait: 1800, fade: true };
    if (move === 'trayArrives') return { wait: 1200 };
    if (move === 'hangUp') return { wait: 700 };
    return {};
  },
};
