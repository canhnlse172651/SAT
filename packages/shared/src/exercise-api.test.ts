import { describe, expect, it } from 'vitest';
import { saveAttemptBodySchema } from './exercise-api.js';

describe('saveAttemptBodySchema (AC-14.4, AC-14.7)', () => {
  it('[005:AC-14.7] takes the id of the question last viewed', () => {
    expect(saveAttemptBodySchema.parse({ lastQuestion: 'q_7-a' })).toEqual({
      answers: {},
      lastQuestion: 'q_7-a',
    });
    expect(() => saveAttemptBodySchema.parse({ lastQuestion: 'bad id!' })).toThrow();
    expect(() => saveAttemptBodySchema.parse({ lastQuestion: 'x'.repeat(41) })).toThrow();
  });
});
