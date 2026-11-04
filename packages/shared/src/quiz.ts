import { z } from 'zod';
import { hskBandSchema } from './hsk.js';
import { formatNumber } from './numbers.js';

/*
 * Feature 018 — "AI là triệu phú" (S25): rules, exact spec wording (§7 rule steps and MC lines, REQ-3 / REQ-4 messages),
 * bet input rules and the request / view schemas. The wallet transitions (`applyQuizBet`, `applyQuizSettle`) live with the
 * other server-only wallet rules in `game.ts`.
 */

/** Provisional name (spec §10, Q-1): every UI string and "Lịch sử xu" label is built from this constant (AC-12.6). */
export const QUIZ_NAME = 'AI là triệu phú';
/** The same provisional name in Chinese, on the S25 studio board (V26-37); renamed together with `QUIZ_NAME`. */
export const QUIZ_NAME_ZH = '谁是百万富翁';

/** Rules of a round — constants, not configuration. */
export const QUIZ_RULES = {
  questions: 20,
  options: 4,
  maxWrong: 2,
  minBet: 10,
  payoutFactor: 3,
  questionMs: 30_000,
  /** Answers received up to 32 s after the question was shown still count (AC-8.2). */
  graceMs: 2_000,
  /** A round is lost after 60 continuous minutes without an action of the HV (AC-11.5, AC-11.8). */
  idleMs: 3_600_000,
  minWords: 20,
  /** A listening question whose audio has not loaded in 2 s becomes "Nghĩa → Chữ Hán" (AC-5.5). */
  audioProbeMs: 2_000,
  /** Recent bet request ids kept on the wallet for replays (AC-4.6). */
  recentBets: 20,
} as const;

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
export type OptionLetter = (typeof OPTION_LETTERS)[number];

export const QUIZ_ERROR_CODES = {
  ROUND_OPEN: 'ROUND_OPEN',
} as const;

const xu = (n: number): string => `${formatNumber(n)} xu`;

/** §7 "Thể lệ" — 8 steps, verbatim (AC-2.1). */
export const QUIZ_RULE_STEPS: readonly { title: string; body: string }[] = [
  {
    title: 'Chào mừng',
    body: `Chào mừng bạn đến với ${QUIZ_NAME}! Bạn sẽ trả lời 20 câu hỏi về từ vựng tiếng Trung của cấp HSK bạn chọn.`,
  },
  {
    title: 'Đặt cược',
    body: 'Trước khi chơi, bạn đặt cược từ 10 xu đến toàn bộ số xu bạn có. Xu cược bị trừ ngay khi bạn xác nhận và không được hoàn lại.',
  },
  {
    title: 'Câu hỏi',
    body: 'Mỗi câu có 4 đáp án A, B, C, D và chỉ có 1 đáp án đúng. Chọn một đáp án là chốt câu trả lời, không đổi được.',
  },
  {
    title: 'Thời gian',
    body: 'Bạn có 30 giây cho mỗi câu. Hết giờ mà chưa chọn đáp án thì câu đó tính là sai.',
  },
  {
    title: 'Khi nào thua',
    body: 'Bạn được sai tối đa 2 câu. Sai câu thứ 3 là thua ngay và mất toàn bộ xu đã cược.',
  },
  {
    title: 'Khi nào thắng',
    body: 'Trả lời hết 20 câu với ít nhất 18 câu đúng là thắng: bạn nhận gấp 3 lần số xu cược.',
  },
  {
    title: 'Trợ giúp',
    body: 'Bấm "Trợ giúp" để xem các trợ giúp. Mỗi lượt bạn được dùng 50:50 một lần (bỏ đi 2 đáp án sai) và Bỏ qua câu hỏi một lần (câu đó không tính đúng, không tính sai và không có câu thay thế, nên bạn vẫn cần ít nhất 18 câu đúng để thắng). Đồng hồ vẫn chạy.',
  },
  {
    title: 'Rời trò chơi',
    body: 'Nếu bạn rời đi giữa chừng, đồng hồ của câu đang hỏi vẫn chạy. Quay lại trong vòng 60 phút kể từ thao tác cuối của bạn để chơi tiếp. Chọn "Dừng chơi" hoặc để quá 60 phút không thao tác là thua và mất xu cược.',
  },
];

/** §7 "Lời thoại MC" (AC-6.3). `question(i)` is 1-based. */
export const MC_LINES = {
  bet: 'Bạn muốn cược bao nhiêu xu?',
  question: (i: number): string =>
    i === 1
      ? 'Xin chào! Chúng ta bắt đầu với câu hỏi số 1.'
      : `Câu hỏi số ${i}. Mời bạn chọn đáp án.`,
  right: 'Chính xác!',
  wrong: (letter: string): string => `Rất tiếc! Đáp án đúng là ${letter}.`,
  timeout: (letter: string): string => `Hết giờ! Đáp án đúng là ${letter}.`,
  fifty: 'Tôi đã bỏ đi hai đáp án sai. Chúc bạn may mắn!',
  skip: (letter: string): string => `Chúng ta bỏ qua câu này. Đáp án đúng là ${letter}.`,
  win: (payout: number): string => `Xin chúc mừng! Bạn đã thắng ${xu(payout)}!`,
  lose: (i: number): string => `Rất tiếc, bạn dừng bước ở câu ${i}. Hẹn gặp lại!`,
  resume: 'Chào mừng bạn quay lại! Chúng ta tiếp tục nhé.',
} as const;

/** §7 "Trợ giúp" (V26-43, AC-16.2): in this order, each once per round. */
export const QUIZ_LIFELINES = [
  { id: 'fifty', name: '50:50', description: 'Bỏ đi 2 đáp án sai của câu đang hỏi.' },
  {
    id: 'skip',
    name: 'Bỏ qua câu hỏi',
    description: 'Bỏ qua câu đang hỏi: không tính đúng, không tính sai và không có câu thay thế.',
  },
] as const;
export type QuizLifeline = (typeof QUIZ_LIFELINES)[number]['id'];

/** Exact wording of S22 / S25 (REQ-1, REQ-3, REQ-4, REQ-7 – REQ-12). */
export const QUIZ_MESSAGES = {
  entryLine: 'Trả lời 20 câu tiếng Trung, đặt cược xu, thắng gấp 3.',
  playing: 'Đang chơi dở',
  balance: (n: number): string => `Số dư: ${xu(n)}`,
  betRange: (balance: number): string => `Tối thiểu 10 xu, tối đa ${xu(balance)}.`,
  notInteger: 'Nhập số xu cược là số nguyên.',
  belowMin: 'Số xu cược tối thiểu là 10 xu.',
  overBalance: (balance: number): string => `Số xu cược không được lớn hơn số dư ${xu(balance)}.`,
  noCoins: 'Bạn cần ít nhất 10 xu để đặt cược. Chơi trò chơi chạy để nhận thêm xu.',
  noWords: `Kho tự học chưa có đủ từ vựng để chơi ${QUIZ_NAME}. Hãy quay lại sau.`,
  loadFailed: 'Không tải được thông tin đặt cược. Vui lòng thử lại.',
  confirmTitle: 'Xác nhận đặt cược',
  confirmLines: (bet: number, level: string): string[] => [
    `Cược: ${xu(bet)} · Cấp: ${level}`,
    `Thắng (đúng ít nhất 18/20 câu): nhận ${xu(bet * QUIZ_RULES.payoutFactor)}.`,
    `Sai câu thứ 3: thua và mất toàn bộ ${xu(bet)} cược.`,
    'Xu cược được trừ ngay khi xác nhận và không được hoàn lại.',
  ],
  insufficient: 'Bạn không đủ xu để đặt cược này.',
  notEnoughWords: 'Cấp HSK này không còn đủ từ vựng để chơi. Hãy chọn cấp khác.',
  betFailed: 'Chưa đặt cược được. Vui lòng thử lại.',
  roundOpen: 'Bạn đang có một lượt chơi chưa kết thúc.',
  answerFailed: 'Chưa gửi được câu trả lời. Vui lòng thử lại.',
  fiftyFailed: 'Chưa dùng được 50:50. Vui lòng thử lại.',
  skipFailed: 'Chưa bỏ qua được câu hỏi. Vui lòng thử lại.',
  helpTitle: 'Trợ giúp',
  lifelineLeft: 'Còn',
  lifelineUsed: 'Đã dùng',
  helpClosed: 'Chỉ dùng được trợ giúp khi câu đang hỏi chưa được trả lời.',
  skipped: 'Bỏ qua',
  timeUp: 'Hết giờ!',
  tenSeconds: 'Còn 10 giây',
  quitQuestion: (bet: number): string =>
    `Dừng chơi? Bạn sẽ thua lượt này và mất ${xu(bet)} đã cược.`,
  endedAway: 'Lượt chơi này đã kết thúc khi bạn không ở trong trò chơi.',
  no3d: 'Thiết bị của bạn không hiển thị được trường quay 3D. Bạn vẫn chơi được đầy đủ.',
  historyLabel: (kind: 'quizBet' | 'quizWin'): string =>
    `${kind === 'quizBet' ? 'Cược' : 'Thắng'} ${QUIZ_NAME}`,
} as const;

/** "1250" or "1.250" (dots grouping thousands) → 1250; anything else (empty, decimals, signs, spaces inside, 0) → null. */
export function parseBetInput(text: string): number | null {
  const t = text.trim();
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(t)) return null;
  const n = Number(t.replaceAll('.', ''));
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/** The message under "Số xu cược" for a parsed bet, or null when it may be confirmed (AC-3.3 – AC-3.5). */
export function betProblem(bet: number | null, balance: number): string | null {
  if (bet === null) return QUIZ_MESSAGES.notInteger;
  if (bet < QUIZ_RULES.minBet) return QUIZ_MESSAGES.belowMin;
  if (bet > balance) return QUIZ_MESSAGES.overBalance(balance);
  return null;
}

/* ------------------------------------------------------------------------------------------------------------------
 * Schemas
 * ---------------------------------------------------------------------------------------------------------------- */

const index = z
  .number()
  .int()
  .min(0)
  .max(QUIZ_RULES.questions - 1);
const choice = z
  .number()
  .int()
  .min(0)
  .max(QUIZ_RULES.options - 1);
const nonNegInt = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);

export const quizBetRequestSchema = z
  .object({
    level: hskBandSchema,
    bet: z.number().int().min(QUIZ_RULES.minBet).max(Number.MAX_SAFE_INTEGER),
    sound: z.boolean(),
    requestId: z.uuid(),
  })
  .strict();
export type QuizBetRequest = z.infer<typeof quizBetRequestSchema>;

export const quizNextRequestSchema = z.object({ sound: z.boolean() }).strict();
export const quizReadyRequestSchema = z.object({ i: index, audio: z.boolean() }).strict();
export const quizAnswerRequestSchema = z.object({ i: index, choice: choice.nullable() }).strict();
export const quizFiftyRequestSchema = z.object({ i: index }).strict();
export const quizSkipRequestSchema = z.object({ i: index }).strict();

export const quizQuestionTypeSchema = z.enum(['meaningToHanzi', 'hanziToPinyin', 'listenToHanzi']);
export type QuizQuestionType = z.infer<typeof quizQuestionTypeSchema>;

const wordSchema = z.object({
  hanzi: z.string(),
  pinyin: z.string(),
  meaning: z.string(),
  audioUrl: z.string().nullable(),
});
export type QuizWord = z.infer<typeof wordSchema>;

/** A question as the device sees it: the answer key appears only in `graded`, after grading (AC-8.1). */
export const quizQuestionViewSchema = z.object({
  i: index,
  type: quizQuestionTypeSchema,
  prompt: z.object({
    meaning: z.string().nullable(),
    hanzi: z.string().nullable(),
    audioUrl: z.string().nullable(),
  }),
  options: z.array(z.string()).length(QUIZ_RULES.options),
  /** Options removed by 50:50 (AC-9.1). */
  hidden: z.array(choice).max(2),
  /** A listening question waits for the device's audio check before its 30 s start (AC-5.5). */
  pendingAudio: z.boolean(),
  /** Time left by the system's clock; null before the question started or once graded (NFR-4). */
  remainingMs: nonNegInt.nullable(),
  graded: z
    .object({
      choice: choice.nullable(),
      /** `skipped` = "Bỏ qua câu hỏi" (V26-43): neither right nor wrong. */
      result: z.enum(['correct', 'wrong', 'timeout', 'skipped']),
      correctIndex: choice,
      word: wordSchema,
    })
    .nullable(),
});
export type QuizQuestionView = z.infer<typeof quizQuestionViewSchema>;

/** `notEnough` = question 20 ended with fewer than 18 right after a skip (AC-10.7). */
export const quizEndReasonSchema = z.enum(['completed', 'notEnough', 'thirdWrong', 'quit', 'idle']);
export type QuizEndReason = z.infer<typeof quizEndReasonSchema>;

export const quizRoundViewSchema = z.object({
  roundId: z.string(),
  level: hskBandSchema,
  bet: nonNegInt,
  /** Wallet balance after the latest change of this round (AC-12.4). */
  balance: nonNegInt,
  status: z.enum(['active', 'won', 'lost']),
  endReason: quizEndReasonSchema.nullable(),
  /** Current question, 0-based. */
  i: index,
  wrong: z
    .number()
    .int()
    .min(0)
    .max(QUIZ_RULES.maxWrong + 1),
  right: z.number().int().min(0).max(QUIZ_RULES.questions),
  fiftyUsed: z.boolean(),
  /** "Bỏ qua câu hỏi" used in this round (V26-43). */
  skipUsed: z.boolean(),
  /** The round ended while the HV was not on S25 and its result was not seen yet (AC-11.6). */
  endedAway: z.boolean(),
  question: quizQuestionViewSchema,
  result: z
    .object({
      payout: nonNegInt,
      /** Wrong (incl. timeout) first, then the skipped word, then the right ones (AC-10.5). */
      review: z.array(wordSchema.extend({ wrong: z.boolean(), skipped: z.boolean() })),
    })
    .nullable(),
});
export type QuizRoundView = z.infer<typeof quizRoundViewSchema>;

export const quizLobbySchema = z.object({
  balance: nonNegInt,
  levels: z
    .array(z.object({ level: hskBandSchema, published: nonNegInt, playable: z.boolean() }))
    .length(7),
  lastLevel: hskBandSchema.nullable(),
  /** The HV's saved figure code (011), null = the default figure (AC-6.1). */
  figure: z.string().nullable(),
  /** The open round, or a round that ended away and is not seen yet (AC-11.4, AC-11.6). */
  round: quizRoundViewSchema.nullable(),
});
export type QuizLobby = z.infer<typeof quizLobbySchema>;

export const quizStatusSchema = z.object({ open: z.boolean() });
