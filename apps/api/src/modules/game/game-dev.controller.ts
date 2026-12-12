import { Body, Controller, Get, HttpCode, Inject, Param, Post } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { HSK_BANDS, STORE_ITEMS, hskBandSchema, storeItem } from '@sat/shared';
import { type Connection, Types } from 'mongoose';
import { z } from 'zod';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { FILE_STORAGE, type FileStorage } from '../../common/ports/index.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { parse } from '../../common/validation/parse.js';
import {
  DEV_VOCAB_COLLECTION,
  type DevVocabRow,
  DevVocabulary,
  presetRows,
} from './vocabulary.port.js';
import { QuizService } from './quiz.service.js';
import { WalletService } from './wallet.service.js';

const vocabularyBody = z.strictObject({
  preset: z.literal('sample').optional(),
  words: z
    .array(
      z.strictObject({
        level: hskBandSchema,
        hanzi: z.string().min(1).max(20),
        pinyin: z.string().min(1).max(60),
        meaning: z.string().min(1).max(120),
        audio: z.boolean().optional(),
      }),
    )
    .max(500)
    .optional(),
  replace: z.boolean().default(true),
});

const walletBody = z.strictObject({
  balance: z.number().int().min(0).optional(),
  earnedToday: z.number().int().min(0).max(300).optional(),
  best: z.number().int().min(0).nullable().optional(),
  owned: z
    .array(z.string().refine((id) => !!storeItem(id), 'unknown item'))
    .max(STORE_ITEMS.length)
    .optional(),
});

/** A 0.4 s 440 Hz tone (16-bit mono WAV) standing in for a pronunciation recording. */
function toneWav(): Uint8Array {
  const rate = 8000;
  const samples = Math.round(rate * 0.4);
  const buf = Buffer.alloc(44 + samples * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + samples * 2, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i += 1)
    buf.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 440 * i) / rate) * 8000), 44 + i * 2);
  return new Uint8Array(buf);
}

/**
 * Dev / test only (registered with `devHelpers`, never in production — AC-7.8): QA preconditions for 017 — the 016
 * stand-in vocabulary of the caller's workspace and the caller's wallet (plan §14, analysis F13).
 */
@Controller('dev/game')
export class GameDevController {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    @Inject(FILE_STORAGE) private readonly files: FileStorage,
    private readonly vocabulary: DevVocabulary,
    private readonly wallet: WalletService,
    private readonly quiz: QuizService,
  ) {}

  /** Fills `dev_self_study_vocab` for the caller's workspace; answers the counts per level. */
  @Roles('GV', 'HV')
  @Post('vocabulary')
  @HttpCode(200)
  async seedVocabulary(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    const b = parse(vocabularyBody, body);
    const workspaceId = new Types.ObjectId(p.workspaceId);
    const rows = this.connection.collection<DevVocabRow>(DEV_VOCAB_COLLECTION);
    if (b.replace) await rows.deleteMany({ workspaceId });
    let audioFileId: string | null = null;
    if (b.words?.some((w) => w.audio)) {
      const meta = await this.files.put({
        workspaceId: p.workspaceId,
        ownerId: p.userId,
        filename: 'tone.wav',
        contentType: 'audio/wav',
        bytes: toneWav(),
      });
      audioFileId = meta.id;
    }
    const added: DevVocabRow[] = [
      ...(b.preset ? presetRows(workspaceId) : []),
      ...(b.words ?? []).map((w) => ({
        workspaceId,
        level: String(w.level),
        hanzi: w.hanzi,
        pinyin: w.pinyin,
        meaning: w.meaning,
        audioFileId: w.audio ? audioFileId : null,
      })),
    ];
    if (added.length) await rows.insertMany(added);
    const counts = await this.vocabulary.publishedCounts(p.workspaceId);
    return Object.fromEntries(HSK_BANDS.map((band) => [String(band), counts.get(band) ?? 0]));
  }

  /** Sets the caller's wallet; no ledger row (money invariants are measured after `setAt`). */
  @Roles('HV')
  @Post('wallet')
  @HttpCode(200)
  setWallet(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.wallet.devSet(p.workspaceId, p.userId, parse(walletBody, body));
  }

  /** 018 QA: the caller's latest "AI là triệu phú" round with its answer key (`correct` = index of A – D). */
  @Roles('HV')
  @Get('quiz/current')
  quizCurrent(@CurrentUser() p: AuthPrincipal) {
    return this.quiz.devCurrent(p);
  }

  /**
   * 018 QA (TC-097, AC-15.5): what is left of one HV's rounds, wallet and transactions in the caller's workspace — a
   * deleted HV has no session left to ask with (counts only, no content).
   */
  @Roles('GV')
  @Get('student-data/:userId')
  async studentData(@CurrentUser() p: AuthPrincipal, @Param('userId') userId: string) {
    if (!Types.ObjectId.isValid(userId)) throw notFound();
    const filter = {
      workspaceId: new Types.ObjectId(p.workspaceId),
      userId: new Types.ObjectId(userId),
    };
    const count = (name: string) => this.connection.collection(name).countDocuments(filter);
    return {
      quizRounds: await count('quiz_rounds'),
      wallets: await count('game_wallets'),
      transactions: await count('coin_transactions'),
    };
  }
}
