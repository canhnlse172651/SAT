/**
 * Module 022 — the registry of the topics played as a 3D story on S31 (V26-55 restaurant, V26-61 the others one at a time,
 * REQ-27): each one's definition and place. The lines are in the scripts entry (STORY_SCRIPTS).
 */
import type { ConvTopicId } from './catalogue.js';
import type { StoryRoom } from './place.js';
import { RESTAURANT_ROOM } from './room.js';
import { HOTEL_ROOM } from './room-hotel.js';
import { HOTEL_STORY, RESTAURANT_STORY, type StoryDef } from './story.js';
import { TOPIC_STORIES } from './story-topics.js';

/** The topics already played as a 3D story on S31, in rollout order. */
export const STORY_DEFS: Readonly<Partial<Record<ConvTopicId, StoryDef>>> = {
  'nha-hang': RESTAURANT_STORY,
  'khach-san': HOTEL_STORY,
  ...Object.fromEntries(TOPIC_STORIES.map((t) => [t.def.topic, t.def])),
};

/** The places of the story topics. */
export const STORY_ROOMS: Readonly<Partial<Record<string, StoryRoom>>> = {
  'nha-hang': RESTAURANT_ROOM,
  'khach-san': HOTEL_ROOM,
  ...Object.fromEntries(TOPIC_STORIES.map((t) => [t.def.topic, t.room])),
};

export function storyDef(topic: string): StoryDef | undefined {
  return STORY_DEFS[topic as ConvTopicId];
}

export function storyRoom(topic: string): StoryRoom | undefined {
  return STORY_ROOMS[topic];
}
