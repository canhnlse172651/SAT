import type { ConvScript, ConvTopic, ConvVisit, Zh } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Button, HanziText, Icon, PinyinText } from '../../components';
import { CONV_TEXT } from './conversation-text';
import { useProgressStore } from './progress-store';
import { useVisitStore } from './visit-store';

function ZhBlock({
  z,
  who,
  hasVoice,
  onListen,
  errorKey,
}: {
  z: Zh;
  who?: string;
  hasVoice: boolean;
  onListen: () => void;
  errorKey: string;
}) {
  const failed = useVisitStore((s) => s.speakErrors.includes(errorKey));
  return (
    <div className="conv-review__item">
      {who && <p className="conv-line__who">{who}</p>}
      <HanziText serif={false} className="conv-review__han">
        {z.hanzi}
      </HanziText>
      <PinyinText className="conv-review__py">{z.pinyin}</PinyinText>
      <p className="conv-review__vi">{z.meaning}</p>
      {hasVoice && (
        <Button size="sm" variant="ghost" onClick={onListen}>
          <Icon name="audio" size={16} />
          {CONV_TEXT.listen}
        </Button>
      )}
      {failed && <p className="conv-line__err">{CONV_TEXT.speakFailed}</p>}
    </div>
  );
}

/** A pair of "Câu mẫu": the other side's line right before (if any) and the HV's right line. */
interface Pair {
  key: string;
  before: { z: Zh; who: string } | null;
  answer: Zh;
}

/** The pairs of one finished branch: the question + the choice, then every turn with the line before it (AC-9.2). */
function branchPairs(
  k: number,
  topic: ConvTopic,
  script: ConvScript,
  question: { z: Zh; who: string } | null,
  choice: Zh,
): Pair[] {
  const out: Pair[] = [{ key: `${k}c`, before: question, answer: choice }];
  const other = topic.situations[k]?.other.name ?? '';
  script.lines.forEach((l, i) => {
    if (l.speaker !== 'you') return;
    const prev = script.lines[i - 1];
    out.push({
      key: `${k}-${i}`,
      before: prev?.speaker === 'other' ? { z: prev, who: other } : null,
      answer: l,
    });
  });
  return out;
}

/**
 * "Tổng kết" of a visit (022 REQ-9, V26-58): how many situations were finished, this visit's mistakes, a line per
 * finished branch with its best run, "Câu mẫu" by branch in the order learned, "Từ mới" — "Mở đầu" then the branches in
 * §7 order —, always with pinyin and meaning, "Nghe" with a voice, then "Học lại" and "Về bản đồ". The title takes the
 * focus (AC-13.4).
 */
export function VisitReview({
  topic,
  visit,
  scripts,
  hasVoice,
  onSpeak,
  onAgain,
  onMap,
}: {
  topic: ConvTopic;
  visit: ConvVisit;
  scripts: readonly ConvScript[];
  hasVoice: boolean;
  onSpeak: (text: string, key: string) => void;
  onAgain: () => void;
  onMap: () => void;
}) {
  const done = useVisitStore((s) => s.done);
  const best = useProgressStore((s) => s.best);
  const save = useProgressStore((s) => s.save);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, []);

  const total = done.reduce((n, d) => n + d.mistakes, 0);
  const you = (k: number) => CONV_TEXT.you(topic.situations[k]?.you ?? visit.you);
  const byOrder = [...done].sort((a, b) => a.k - b.k);

  return (
    <section className="conv-review" aria-labelledby="conv-review-title">
      <h2 id="conv-review-title" ref={title} tabIndex={-1} className="conv-review__title">
        {CONV_TEXT.review}
      </h2>
      <p className="conv-review__done">{CONV_TEXT.finished(done.length, topic.name)}</p>
      <p>{CONV_TEXT.mistakes(total)}</p>
      <ul className="conv-review__branches">
        {done.map((d) => {
          const s = topic.situations[d.k];
          const id = s?.id ?? '';
          return (
            <li key={d.k}>
              {CONV_TEXT.branchResult(s?.name ?? '', d.mistakes, best[id] ?? d.mistakes)}
            </li>
          );
        })}
      </ul>
      {save === 'retrying' && (
        <p className="conv-review__unsaved" role="status">
          {CONV_TEXT.unsaved}
        </p>
      )}
      <h3 className="conv-review__h">{CONV_TEXT.models}</h3>
      {done.map((d) => {
        const script = scripts[d.k];
        if (!script) return null;
        const question = d.question ? { z: d.question.z, who: d.question.role.name } : null;
        return (
          <section key={d.k} className="conv-review__part">
            <h4 className="conv-review__part-h">{topic.situations[d.k]?.name}</h4>
            <ol className="conv-review__list">
              {branchPairs(d.k, topic, script, question, d.choice).map(
                ({ key, before, answer }) => (
                  <li key={key} className="conv-review__pair">
                    {before && (
                      <ZhBlock
                        z={before.z}
                        who={before.who}
                        hasVoice={hasVoice}
                        onListen={() => onSpeak(before.z.hanzi, `m${key}b`)}
                        errorKey={`m${key}b`}
                      />
                    )}
                    <ZhBlock
                      z={answer}
                      who={you(d.k)}
                      hasVoice={hasVoice}
                      onListen={() => onSpeak(answer.hanzi, `m${key}`)}
                      errorKey={`m${key}`}
                    />
                  </li>
                ),
              )}
            </ol>
          </section>
        );
      })}
      <h3 className="conv-review__h">{CONV_TEXT.words}</h3>
      {visit.words.length > 0 && (
        <section className="conv-review__part">
          <h4 className="conv-review__part-h">{CONV_TEXT.opening}</h4>
          <ul className="conv-review__words">
            {visit.words.map((w, i) => (
              <li key={w.hanzi}>
                <ZhBlock
                  z={w}
                  hasVoice={hasVoice}
                  onListen={() => onSpeak(w.hanzi, `wo${i}`)}
                  errorKey={`wo${i}`}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
      {byOrder.map((d) => (
        <section key={d.k} className="conv-review__part">
          <h4 className="conv-review__part-h">{topic.situations[d.k]?.name}</h4>
          <ul className="conv-review__words">
            {(scripts[d.k]?.words ?? []).map((w, i) => (
              <li key={w.hanzi}>
                <ZhBlock
                  z={w}
                  hasVoice={hasVoice}
                  onListen={() => onSpeak(w.hanzi, `w${d.k}-${i}`)}
                  errorKey={`w${d.k}-${i}`}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className="conv-review__actions">
        <Button variant="outline" onClick={onAgain}>
          {CONV_TEXT.again}
        </Button>
        <Button onClick={onMap}>{CONV_TEXT.toMap}</Button>
      </div>
    </section>
  );
}
