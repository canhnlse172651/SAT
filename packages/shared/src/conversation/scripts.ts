/**
 * The 24 scripts of 022 by situation id (REQ-11): 1.1 is the reference script of spec §7 word for word, the others follow
 * the §7 activity flows and the content rules (checked by `conversation.test.ts`; HSK level and naturalness by the
 * teacher's review — NFR-4). Pure literals: only the S30 chunk imports them.
 */
import type { ConvScript } from './rules.js';
import { RESTAURANT } from './topic-1-restaurant.js';
import { HOTEL } from './topic-2-hotel.js';
import { MARKET } from './topic-3-market.js';
import { DRINKS } from './topic-4-drinks.js';
import { TRAVEL } from './topic-5-travel.js';
import { CLINIC } from './topic-6-clinic.js';
import { BANK_POST } from './topic-7-bank-post.js';
import { STATION } from './topic-8-station.js';

export const SCRIPTS: Readonly<Record<string, ConvScript>> = {
  ...RESTAURANT,
  ...HOTEL,
  ...MARKET,
  ...DRINKS,
  ...TRAVEL,
  ...CLINIC,
  ...BANK_POST,
  ...STATION,
};
