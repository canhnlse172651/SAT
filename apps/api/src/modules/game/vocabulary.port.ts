import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { HSK_BANDS, type HskBand } from '@sat/shared';
import { type Connection, Types } from 'mongoose';

/**
 * 017 ← 016 (contracts/ports.ts §1): the published vocabulary of the workspace's Kho tự học. 016 binds its reader to
 * `SELF_STUDY_VOCABULARY` (like 006 binds 003's CLASS_EXAMS). Until then production binds `EmptyVocabulary` (every level
 * "Chưa đủ từ", AC-2.5) and dev / test bind `DevVocabulary` over `dev_self_study_vocab` (plan §14 deviation).
 */

/** One published vocabulary entry as the game needs it (017 AC-3.1). */
export interface GameWord {
  /** Stable id of the entry (016 AC-3.10). */
  id: string;
  /** Simplified Hanzi. */
  hanzi: string;
  /** Tone-marked pinyin. */
  pinyin: string;
  /** The FIRST Vietnamese meaning, in the entry's order. */
  meaning: string;
  /** Pronunciation audio the HV's browser can fetch (e.g. `/api/files/<id>`), or null when the entry has none. */
  audioUrl: string | null;
}

export interface SelfStudyVocabulary {
  /** Number of entries in status "Đã xuất bản" per level of the workspace's library (missing level = 0). AC-2.2, AC-2.5. */
  publishedCounts(workspaceId: string): Promise<Map<HskBand, number>>;
  /** Up to `n` distinct published entries of `level`, uniformly at random; fewer when the level has fewer. */
  sample(workspaceId: string, level: HskBand, n: number): Promise<GameWord[]>;
}

export const SELF_STUDY_VOCABULARY = Symbol('SELF_STUDY_VOCABULARY');

/** Production until 016 exists: no published vocabulary, so the game is visible but not playable (AC-2.5). */
@Injectable()
export class EmptyVocabulary implements SelfStudyVocabulary {
  publishedCounts(): Promise<Map<HskBand, number>> {
    return Promise.resolve(new Map());
  }
  sample(): Promise<GameWord[]> {
    return Promise.resolve([]);
  }
}

/** `dev_self_study_vocab` (data-model §2): dev / test only, never read in production. */
export const DEV_VOCAB_COLLECTION = 'dev_self_study_vocab';

export interface DevVocabRow {
  _id?: Types.ObjectId;
  workspaceId: Types.ObjectId;
  /** `String(band)`: '1' … '6', '7-9'. */
  level: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  audioFileId: string | null;
}

const bandOf = (level: string): HskBand | null =>
  HSK_BANDS.find((b) => String(b) === level) ?? null;

/** Dev / test stand-in for 016, filled by `POST /api/dev/game/vocabulary` and the API seed. */
@Injectable()
export class DevVocabulary implements SelfStudyVocabulary {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  private get rows() {
    return this.connection.collection<DevVocabRow>(DEV_VOCAB_COLLECTION);
  }

  async publishedCounts(workspaceId: string): Promise<Map<HskBand, number>> {
    if (!Types.ObjectId.isValid(workspaceId)) return new Map();
    const groups = await this.rows
      .aggregate<{ _id: string; n: number }>([
        { $match: { workspaceId: new Types.ObjectId(workspaceId) } },
        { $group: { _id: '$level', n: { $sum: 1 } } },
      ])
      .toArray();
    const counts = new Map<HskBand, number>();
    for (const g of groups) {
      const band = bandOf(g._id);
      if (band !== null) counts.set(band, g.n);
    }
    return counts;
  }

  async sample(workspaceId: string, level: HskBand, n: number): Promise<GameWord[]> {
    if (!Types.ObjectId.isValid(workspaceId) || n <= 0) return [];
    const picked = await this.rows
      .aggregate<DevVocabRow & { _id: Types.ObjectId }>([
        { $match: { workspaceId: new Types.ObjectId(workspaceId), level: String(level) } },
        { $sample: { size: n } },
      ])
      .toArray();
    return picked.map((r) => ({
      id: String(r._id),
      hanzi: r.hanzi,
      pinyin: r.pinyin,
      meaning: r.meaning,
      audioUrl: r.audioFileId ? `/api/files/${r.audioFileId}` : null,
    }));
  }
}

/** Built-in sample preset (dev seed, `POST /api/dev/game/vocabulary { preset: true }`): HSK1 and HSK2 are playable. */
export const SAMPLE_VOCABULARY: Readonly<
  Partial<Record<string, readonly [string, string, string][]>>
> = {
  '1': [
    ['爱', 'ài', 'yêu'],
    ['八', 'bā', 'tám'],
    ['爸爸', 'bàba', 'bố'],
    ['杯子', 'bēizi', 'cái cốc'],
    ['北京', 'Běijīng', 'Bắc Kinh'],
    ['本', 'běn', 'quyển'],
    ['不', 'bù', 'không'],
    ['菜', 'cài', 'món ăn'],
    ['茶', 'chá', 'trà'],
    ['吃', 'chī', 'ăn'],
    ['出租车', 'chūzūchē', 'xe taxi'],
    ['打电话', 'dǎ diànhuà', 'gọi điện thoại'],
    ['大', 'dà', 'to'],
    ['点', 'diǎn', 'giờ'],
    ['电脑', 'diànnǎo', 'máy tính'],
    ['电视', 'diànshì', 'ti vi'],
    ['电影', 'diànyǐng', 'phim'],
    ['东西', 'dōngxi', 'đồ vật'],
    ['都', 'dōu', 'đều'],
    ['读', 'dú', 'đọc'],
    ['对不起', 'duìbuqǐ', 'xin lỗi'],
    ['多', 'duō', 'nhiều'],
    ['儿子', 'érzi', 'con trai'],
    ['二', 'èr', 'hai'],
    ['饭店', 'fàndiàn', 'nhà hàng'],
    ['飞机', 'fēijī', 'máy bay'],
    ['狗', 'gǒu', 'con chó'],
    ['汉语', 'Hànyǔ', 'tiếng Hán'],
    ['好', 'hǎo', 'tốt'],
    ['喝', 'hē', 'uống'],
  ],
  '2': [
    ['吧', 'ba', 'nhé'],
    ['白', 'bái', 'trắng'],
    ['百', 'bǎi', 'trăm'],
    ['帮助', 'bāngzhù', 'giúp đỡ'],
    ['报纸', 'bàozhǐ', 'tờ báo'],
    ['比', 'bǐ', 'so với'],
    ['别', 'bié', 'đừng'],
    ['宾馆', 'bīnguǎn', 'khách sạn'],
    ['长', 'cháng', 'dài'],
    ['唱歌', 'chànggē', 'hát'],
    ['出', 'chū', 'ra'],
    ['穿', 'chuān', 'mặc'],
  ],
};

/** The preset as rows of `workspaceId` (no audio). */
export const presetRows = (workspaceId: Types.ObjectId): DevVocabRow[] =>
  Object.entries(SAMPLE_VOCABULARY).flatMap(([level, words]) =>
    (words ?? []).map(([hanzi, pinyin, meaning]) => ({
      workspaceId,
      level,
      hanzi,
      pinyin,
      meaning,
      audioFileId: null,
    })),
  );
