/**
 * The 21 scripts of 022 topics 2 – 8 by situation id (REQ-11; since V26-58 the branches of each topic's conversation,
 * `VISITS`), following the §7 activity flows and the content rules
 * (checked by `conversation.test.ts`; HSK level and naturalness by the teacher's review — NFR-4), and the restaurant
 * story of S31 (V26-55, `story-restaurant.ts`; stage 1 is the reference script of §7 word for word). Pure literals: only
 * the S30 / S31 chunks import them (`@sat/shared/conversation-scripts`).
 */
import type { ConvScript } from './rules.js';
import type { ConvVisit } from './visit.js';
import { HOTEL, HOTEL_VISIT } from './topic-2-hotel.js';
import { MARKET, MARKET_VISIT } from './topic-3-market.js';
import { DRINKS, DRINKS_VISIT } from './topic-4-drinks.js';
import { TRAVEL, TRAVEL_VISIT } from './topic-5-travel.js';
import { CLINIC, CLINIC_VISIT } from './topic-6-clinic.js';
import { BANK_POST, BANK_POST_VISIT } from './topic-7-bank-post.js';
import { STATION, STATION_VISIT } from './topic-8-station.js';

export { RESTAURANT_STORY_SCRIPT } from './story-restaurant.js';

export const SCRIPTS: Readonly<Record<string, ConvScript>> = {
  ...HOTEL,
  ...MARKET,
  ...DRINKS,
  ...TRAVEL,
  ...CLINIC,
  ...BANK_POST,
  ...STATION,
};

/** V26-58: the conversation of each topic 2 – 8 by topic id (§7 "Mở đầu cuộc hội thoại"; AC-11.9). */
export const VISITS: Readonly<Record<string, ConvVisit>> = {
  'khach-san': HOTEL_VISIT,
  'sieu-thi-cho': MARKET_VISIT,
  'tra-sua-ca-phe': DRINKS_VISIT,
  'di-lai': TRAVEL_VISIT,
  'benh-vien': CLINIC_VISIT,
  'ngan-hang-buu-dien': BANK_POST_VISIT,
  'ga-tau-san-bay': STATION_VISIT,
};
