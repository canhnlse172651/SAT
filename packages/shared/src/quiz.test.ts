import { describe, expect, it } from 'vitest';
import {
  MC_LINES,
  OPTION_LETTERS,
  QUIZ_MESSAGES,
  QUIZ_NAME,
  QUIZ_LIFELINES,
  QUIZ_NAME_ZH,
  QUIZ_RULES,
  QUIZ_RULE_STEPS,
  betProblem,
  parseBetInput,
  quizAnswerRequestSchema,
  quizBetRequestSchema,
  quizLobbySchema,
  quizRoundViewSchema,
  quizSkipRequestSchema,
} from './quiz.js';

/*
 * Feature 018, T001 — contracts of "AI là triệu phú" (S25): rules as constants, the exact spec wording (§7 rule steps and
 * MC lines, REQ-3 / REQ-4 messages), the bet input rules (AC-3.3 – AC-3.5) and the request / view schemas.
 */

const UUID = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

describe('QUIZ_RULES and QUIZ_NAME', () => {
  it('[018:AC-12.6] keeps the provisional name in one constant', () => {
    expect(QUIZ_NAME).toBe('AI là triệu phú');
  });

  it('[018:AC-6.1] the studio board shows the provisional name in Chinese (V26-37), renamed with it', () => {
    expect(QUIZ_NAME_ZH).toBe('谁是百万富翁');
  });

  it('[018:AC-4.1] [018:AC-7.1] [018:AC-8.2] [018:AC-11.5] fixes the rules of a round', () => {
    expect(QUIZ_RULES).toMatchObject({
      questions: 20,
      options: 4,
      maxWrong: 2,
      minBet: 10,
      payoutFactor: 3,
      questionMs: 30_000,
      graceMs: 2_000,
      idleMs: 3_600_000,
      minWords: 20,
      audioProbeMs: 2_000,
    });
    expect(OPTION_LETTERS).toEqual(['A', 'B', 'C', 'D']);
  });
});

describe('parseBetInput (AC-3.3)', () => {
  it.each([
    ['10', 10],
    ['1250', 1250],
    ['1.000', 1000],
    ['1.000.000', 1_000_000],
    [' 25 ', 25],
  ])('[018:AC-3.3] reads %j as %d', (text, value) => {
    expect(parseBetInput(text)).toBe(value);
  });

  it.each([
    '',
    '   ',
    '12,5',
    '-5',
    'abc',
    '1 000',
    '0',
    '1.00',
    '10.',
    '.100',
    '1e3',
    '9007199254740993',
  ])('[018:AC-3.3] refuses %j', (text) => {
    expect(parseBetInput(text)).toBeNull();
  });
});

describe('betProblem (AC-3.3 – AC-3.5)', () => {
  it('[018:AC-3.3] [018:AC-3.4] [018:AC-3.5] words each refusal exactly, in that order', () => {
    expect(betProblem(null, 100)).toBe('Nhập số xu cược là số nguyên.');
    expect(betProblem(9, 100)).toBe('Số xu cược tối thiểu là 10 xu.');
    expect(betProblem(1251, 1250)).toBe('Số xu cược không được lớn hơn số dư 1.250 xu.');
    expect(betProblem(10, 10)).toBeNull();
    expect(betProblem(1250, 1250)).toBeNull();
  });
});

describe('exact wording', () => {
  it('[018:AC-2.1] has the 8 rule steps of §7 verbatim', () => {
    expect(QUIZ_RULE_STEPS.map((s) => s.title)).toEqual([
      'Chào mừng',
      'Đặt cược',
      'Câu hỏi',
      'Thời gian',
      'Khi nào thua',
      'Khi nào thắng',
      'Trợ giúp',
      'Rời trò chơi',
    ]);
    expect(QUIZ_RULE_STEPS[0]?.body).toBe(
      'Chào mừng bạn đến với AI là triệu phú! Bạn sẽ trả lời 20 câu hỏi về từ vựng tiếng Trung của cấp HSK bạn chọn.',
    );
    expect(QUIZ_RULE_STEPS[4]?.body).toBe(
      'Bạn được sai tối đa 2 câu. Sai câu thứ 3 là thua ngay và mất toàn bộ xu đã cược.',
    );
    expect(QUIZ_RULE_STEPS[6]?.body).toBe(
      'Bấm "Trợ giúp" để xem các trợ giúp. Mỗi lượt bạn được dùng 50:50 một lần (bỏ đi 2 đáp án sai) và Bỏ qua câu hỏi một lần (câu đó không tính đúng, không tính sai và không có câu thay thế, nên bạn vẫn cần ít nhất 18 câu đúng để thắng). Đồng hồ vẫn chạy.',
    );
    expect(QUIZ_RULE_STEPS[7]?.body).toBe(
      'Nếu bạn rời đi giữa chừng, đồng hồ của câu đang hỏi vẫn chạy. Quay lại trong vòng 60 phút kể từ thao tác cuối của bạn để chơi tiếp. Chọn "Dừng chơi" hoặc để quá 60 phút không thao tác là thua và mất xu cược.',
    );
  });

  it('[018:AC-6.3] has the MC lines of §7', () => {
    expect(MC_LINES.bet).toBe('Bạn muốn cược bao nhiêu xu?');
    expect(MC_LINES.question(1)).toBe('Xin chào! Chúng ta bắt đầu với câu hỏi số 1.');
    expect(MC_LINES.question(7)).toBe('Câu hỏi số 7. Mời bạn chọn đáp án.');
    expect(MC_LINES.right).toBe('Chính xác!');
    expect(MC_LINES.wrong('B')).toBe('Rất tiếc! Đáp án đúng là B.');
    expect(MC_LINES.timeout('D')).toBe('Hết giờ! Đáp án đúng là D.');
    expect(MC_LINES.fifty).toBe('Tôi đã bỏ đi hai đáp án sai. Chúc bạn may mắn!');
    expect(MC_LINES.skip('C')).toBe('Chúng ta bỏ qua câu này. Đáp án đúng là C.');
    expect(MC_LINES.win(3000)).toBe('Xin chúc mừng! Bạn đã thắng 3.000 xu!');
    expect(MC_LINES.lose(9)).toBe('Rất tiếc, bạn dừng bước ở câu 9. Hẹn gặp lại!');
    expect(MC_LINES.resume).toBe('Chào mừng bạn quay lại! Chúng ta tiếp tục nhé.');
  });

  it('[018:AC-4.1] [018:AC-4.4] [018:AC-4.5] [018:AC-11.7] words the bet dialog and refusals', () => {
    expect(QUIZ_MESSAGES.confirmLines(100, 'HSK 1')).toEqual([
      'Cược: 100 xu · Cấp: HSK 1',
      'Thắng (đúng ít nhất 18/20 câu): nhận 300 xu.',
      'Sai câu thứ 3: thua và mất toàn bộ 100 xu cược.',
      'Xu cược được trừ ngay khi xác nhận và không được hoàn lại.',
    ]);
    expect(QUIZ_MESSAGES.insufficient).toBe('Bạn không đủ xu để đặt cược này.');
    expect(QUIZ_MESSAGES.notEnoughWords).toBe(
      'Cấp HSK này không còn đủ từ vựng để chơi. Hãy chọn cấp khác.',
    );
    expect(QUIZ_MESSAGES.roundOpen).toBe('Bạn đang có một lượt chơi chưa kết thúc.');
    expect(QUIZ_MESSAGES.historyLabel('quizBet')).toBe('Cược AI là triệu phú');
    expect(QUIZ_MESSAGES.historyLabel('quizWin')).toBe('Thắng AI là triệu phú');
  });
});

describe('schemas', () => {
  it('[018:AC-4.6] a bet carries level, amount, sound and one request id per confirmation', () => {
    expect(
      quizBetRequestSchema.parse({ level: 1, bet: 10, sound: false, requestId: UUID }),
    ).toEqual({ level: 1, bet: 10, sound: false, requestId: UUID });
    for (const bet of [9, 12.5, -5, 0]) {
      expect(
        quizBetRequestSchema.safeParse({ level: 1, bet, sound: false, requestId: UUID }).success,
      ).toBe(false);
    }
    expect(
      quizBetRequestSchema.safeParse({ level: 1, bet: 10, sound: false, requestId: 'x' }).success,
    ).toBe(false);
  });

  it('[018:AC-8.1] an answer is a question index and a choice (null = time ran out), nothing else', () => {
    expect(quizAnswerRequestSchema.parse({ i: 0, choice: 3 })).toEqual({ i: 0, choice: 3 });
    expect(quizAnswerRequestSchema.parse({ i: 19, choice: null })).toEqual({ i: 19, choice: null });
    expect(quizAnswerRequestSchema.safeParse({ i: 0, choice: 4 }).success).toBe(false);
    expect(quizAnswerRequestSchema.safeParse({ i: 20, choice: 0 }).success).toBe(false);
    expect(quizAnswerRequestSchema.safeParse({ i: 0, choice: 1, correct: true }).success).toBe(
      false,
    );
  });

  it('[018:AC-8.1] an ungraded question view has no field that names the correct option', () => {
    const view = {
      roundId: 'r1',
      level: 1,
      bet: 10,
      balance: 90,
      status: 'active',
      endReason: null,
      i: 0,
      wrong: 0,
      right: 0,
      fiftyUsed: false,
      skipUsed: false,
      endedAway: false,
      question: {
        i: 0,
        type: 'meaningToHanzi',
        prompt: { meaning: 'yêu', hanzi: null, audioUrl: null },
        options: ['爱', '八', '爸爸', '杯子'],
        hidden: [],
        pendingAudio: false,
        remainingMs: 30_000,
        graded: null,
        correctIndex: 0,
      },
      result: null,
    };
    const parsed = quizRoundViewSchema.parse(view);
    expect(parsed.question).not.toHaveProperty('correctIndex');
    expect(JSON.stringify(parsed.question)).not.toContain('correct');
  });

  it('[018:AC-3.2] the lobby lists the 7 HSK levels', () => {
    const levels = [1, 2, 3, 4, 5, 6, '7-9'].map((level) => ({
      level,
      published: 0,
      playable: false,
    }));
    expect(
      quizLobbySchema.parse({ balance: 0, levels, lastLevel: null, figure: null, round: null })
        .levels,
    ).toHaveLength(7);
  });
});

describe('lifelines (V26-43)', () => {
  it('[018:AC-16.2] lists 50:50 then "Bỏ qua câu hỏi" with the §7 descriptions', () => {
    expect(QUIZ_LIFELINES.map((l) => [l.id, l.name, l.description])).toEqual([
      ['fifty', '50:50', 'Bỏ đi 2 đáp án sai của câu đang hỏi.'],
      [
        'skip',
        'Bỏ qua câu hỏi',
        'Bỏ qua câu đang hỏi: không tính đúng, không tính sai và không có câu thay thế.',
      ],
    ]);
    expect(QUIZ_MESSAGES.helpTitle).toBe('Trợ giúp');
    expect(QUIZ_MESSAGES.lifelineLeft).toBe('Còn');
    expect(QUIZ_MESSAGES.lifelineUsed).toBe('Đã dùng');
  });

  it('[018:AC-16.4] [018:AC-17.6] words the closed-question line and the skip failure', () => {
    expect(QUIZ_MESSAGES.helpClosed).toBe(
      'Chỉ dùng được trợ giúp khi câu đang hỏi chưa được trả lời.',
    );
    expect(QUIZ_MESSAGES.skipFailed).toBe('Chưa bỏ qua được câu hỏi. Vui lòng thử lại.');
    expect(QUIZ_MESSAGES.skipped).toBe('Bỏ qua');
  });

  it('[018:AC-17.3] a skip names only the question index', () => {
    expect(quizSkipRequestSchema.parse({ i: 3 })).toEqual({ i: 3 });
    expect(quizSkipRequestSchema.safeParse({ i: 20 }).success).toBe(false);
    expect(quizSkipRequestSchema.safeParse({ i: 0, correct: true }).success).toBe(false);
  });

  it('[018:AC-17.1] [018:AC-10.5] [018:AC-10.7] a view carries skipUsed, a skipped grading, skipped review rows and the end below 18', () => {
    const word = { hanzi: '爱', pinyin: 'ài', meaning: 'yêu', audioUrl: null };
    const view = quizRoundViewSchema.parse({
      roundId: 'r1',
      level: 1,
      bet: 10,
      balance: 90,
      status: 'lost',
      endReason: 'notEnough',
      i: 19,
      wrong: 2,
      right: 17,
      fiftyUsed: false,
      skipUsed: true,
      endedAway: false,
      question: {
        i: 19,
        type: 'meaningToHanzi',
        prompt: { meaning: 'yêu', hanzi: null, audioUrl: null },
        options: ['爱', '八', '爸爸', '杯子'],
        hidden: [],
        pendingAudio: false,
        remainingMs: null,
        graded: { choice: null, result: 'skipped', correctIndex: 0, word },
      },
      result: { payout: 0, review: [{ ...word, wrong: false, skipped: true }] },
    });
    expect(view.skipUsed).toBe(true);
    expect(view.question.graded?.result).toBe('skipped');
    expect(view.result?.review[0]?.skipped).toBe(true);
  });
});
