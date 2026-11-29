/**
 * The 21 scripts of 022 topics 2 – 8 by situation id (REQ-11), following the §7 activity flows and the content rules
 * (checked by `conversation.test.ts`; HSK level and naturalness by the teacher's review — NFR-4), and the restaurant
 * story of S31 (V26-55, `story-restaurant.ts`; stage 1 is the reference script of §7 word for word). Pure literals: only
 * the S30 / S31 chunks import them (`@sat/shared/conversation-scripts`).
 */
import type { ConvScript } from './rules.js';
import { HOTEL } from './topic-2-hotel.js';
import { MARKET } from './topic-3-market.js';
import { DRINKS } from './topic-4-drinks.js';
import { TRAVEL } from './topic-5-travel.js';
import { CLINIC } from './topic-6-clinic.js';
import { BANK_POST } from './topic-7-bank-post.js';
import { STATION } from './topic-8-station.js';

import { HOTEL_STORY_SCRIPT } from './story-hotel.js';
import { RESTAURANT_STORY_SCRIPT } from './story-restaurant.js';
import { TOPIC_STORY_SCRIPTS } from './story-topics-scripts.js';
import type { StoryScript } from './story.js';

export { HOTEL_STORY_SCRIPT, RESTAURANT_STORY_SCRIPT };

/** The lines of each story topic of S31 (V26-61: added one topic at a time). */
export const STORY_SCRIPTS: Readonly<Partial<Record<string, StoryScript>>> = {
  'nha-hang': RESTAURANT_STORY_SCRIPT,
  'khach-san': HOTEL_STORY_SCRIPT,
  ...TOPIC_STORY_SCRIPTS,
};

export const SCRIPTS: Readonly<Record<string, ConvScript>> = {
  ...HOTEL,
  ...MARKET,
  ...DRINKS,
  ...TRAVEL,
  ...CLINIC,
  ...BANK_POST,
  ...STATION,
};
