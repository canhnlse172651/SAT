import { expect, test } from '@playwright/test';
import { CONV_TOPICS } from '../../../../packages/shared/src/conversation/catalogue';
import { checkScript } from '../../../../packages/shared/src/conversation/rules';
import { SCRIPTS, STORY_SCRIPTS } from '../../../../packages/shared/src/conversation/scripts';
import { STORY_DEFS } from '../../../../packages/shared/src/conversation/stories';
import { checkStory } from '../../../../packages/shared/src/conversation/story';

// Kho mã, no browser: the automated content check of NFR-4 / REQ-11 (the same checkScript / checkStory the Vitest suite of
// packages/shared/src/conversation uses) run over the shipped built-in content — every situation of topics 2 – 8 and the
// 3D story of every topic. The HSK vocabulary / grammar level itself is the teacher's review (NFR-4, TC-058), not a machine rule.
test('[022:AC-11.4] [022:NFR-4] TC-059 the built-in content passes every automated content rule (21 situations, 9 stories)', () => {
  // every situation of the catalogue (topics 2 – 8) has its script, and nothing else is shipped
  const ids = CONV_TOPICS.filter((t) => !t.story).flatMap((t) => t.situations.map((s) => s.id));
  expect(ids).toHaveLength(21);
  expect(Object.keys(SCRIPTS).sort()).toEqual([...ids].sort());
  const problems: Record<string, string[]> = {};
  for (const id of ids) {
    const p = checkScript(SCRIPTS[id]!);
    if (p.length) problems[id] = p;
  }
  // every topic's 3D story against its own definition (stages, interludes, limits, the three forms of every line)
  const topics = CONV_TOPICS.map((t) => t.id);
  expect(topics).toHaveLength(9);
  let stories = 0;
  for (const topic of topics) {
    const script = STORY_SCRIPTS[topic];
    const def = STORY_DEFS[topic as keyof typeof STORY_DEFS];
    expect(script, `${topic}: story script`).toBeDefined();
    expect(def, `${topic}: story definition`).toBeDefined();
    if (!script || !def) continue;
    stories++;
    const p = checkStory(script, def);
    if (p.length) problems[`story ${topic}`] = p;
  }
  console.log(JSON.stringify({ situations: ids.length, stories, problems }));
  expect(stories).toBe(9);
  expect(problems, 'automated content problems').toEqual({});
});
