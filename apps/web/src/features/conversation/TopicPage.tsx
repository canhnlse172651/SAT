import { convTopic } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { Button, HanziText, Icon, PinyinText, Skeleton } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { focusSoon, topicItem } from '../village/village-items';
import { useVillageStore } from '../village/village-store';
import { CONV_TEXT, scenePath } from './conversation-text';
import { doneCount, useProgressStore } from './progress-store';
import { RESTAURANT_PATH } from './story-text';
import { type ConvEvent, logEvent } from './events';
import './conversation.css';

/**
 * S29 — one topic of Phố giao tiếp (022 REQ-3): the topic's names and short description, "Đã hoàn thành {x}/3 tình huống"
 * and its 3 situation cards (level, role, goal, status not by colour alone, best run, "Bắt đầu" / "Học lại"); nothing is
 * locked. Full window (AC-1.1); "Quay lại" goes to S26 at this topic's door (AC-3.6, AC-2.5).
 */
export function TopicPage() {
  const { topic: topicId = '' } = useParams();
  const topic = convTopic(topicId);
  useDocumentTitle(topic?.name ?? CONV_TEXT.loadFailed);
  useShellFocus(true);
  const navigate = useNavigate();
  const location = useLocation();
  const status = useProgressStore((s) => s.status);
  const best = useProgressStore((s) => s.best);
  const load = useProgressStore((s) => s.load);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (topic && !topic.story) void load();
  }, [topic, load]);
  // V26-57 NFR-10: an S29 opening names its source — "Sân bay", "Ga tàu", a street building, the list, a card or a link
  const source = (location.state as { source?: ConvEvent['source'] } | null)?.source ?? 'link';
  useEffect(() => {
    if (!topic || topic.story) return;
    void logEvent({ type: 'topicOpen', situationId: topic.id, source });
    // once per topic opened, not on every state change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic?.id]);
  useEffect(() => {
    if (status === 'ok') focusSoon(() => title.current);
  }, [status]);

  // V26-55: the restaurant is the S31 story; its old S29 link opens S31 (AC-14.2)
  if (topic?.story) return <Navigate to={RESTAURANT_PATH} replace state={location.state} />;
  if (!topic) return <NotFoundPage />;

  const back = () => {
    // AC-2.5: S26 puts the chibi at this topic's door and focuses it (or its list item / 2D card); topic 8 (V26-57):
    // the place that opened S29 — "Sân bay" or "Ga tàu" —, "Sân bay" after a direct link
    const village = useVillageStore.getState();
    village.setLastItem(topicItem(topic.n, village.lastItem));
    const fromMap = (location.state as { fromMap?: boolean } | null)?.fromMap === true;
    if (fromMap && location.key !== 'default') void navigate(-1);
    else void navigate('/giai-tri', { replace: true });
  };

  return (
    <div className="conv conv-topic" data-screen="S29">
      <header className="conv-bar">
        <Button variant="ghost" className="conv-bar__back" onClick={back}>
          <Icon name="back" />
          {CONV_TEXT.back}
        </Button>
        <h1 ref={title} tabIndex={-1} className="conv-bar__title">
          {topic.name}
        </h1>
      </header>
      <main className="conv-main">
        <section className="conv-topic__head">
          <p className="conv-topic__zh">
            <HanziText serif={false} className="conv-zh">
              {topic.hanzi}
            </HanziText>{' '}
            <PinyinText className="conv-py">{topic.pinyin}</PinyinText>
          </p>
          <p className="conv-topic__desc">{topic.description}</p>
          {status === 'ok' && (
            <p className="conv-topic__done">{CONV_TEXT.done(doneCount(best, topic.id))}</p>
          )}
        </section>
        {status === 'error' ? (
          <div className="conv-error" role="alert">
            <p>{CONV_TEXT.loadFailed}</p>
            <Button onClick={() => void load()}>{CONV_TEXT.retry}</Button>
          </div>
        ) : status !== 'ok' ? (
          <Skeleton />
        ) : (
          <ol className="conv-cards">
            {topic.situations.map((s) => {
              const b = best[s.id];
              const done = b !== undefined;
              return (
                <li key={s.id} className={done ? 'conv-card conv-card--done' : 'conv-card'}>
                  <p className="conv-card__k">{CONV_TEXT.situation(s.k)}</p>
                  <h2 className="conv-card__name">{s.name}</h2>
                  <p className="conv-card__zh">
                    <HanziText serif={false} className="conv-zh">
                      {s.hanzi}
                    </HanziText>{' '}
                    <PinyinText className="conv-py">{s.pinyin}</PinyinText>
                  </p>
                  <p className="conv-card__meta">
                    <span className="conv-card__level">{CONV_TEXT.level(s.level)}</span>
                    <span>{CONV_TEXT.role(s.you)}</span>
                  </p>
                  <p className="conv-card__goal">{s.goal}</p>
                  <p className="conv-card__status" data-status={done ? 'done' : 'todo'}>
                    <Icon name={done ? 'check' : 'clock'} size={16} />
                    {done ? CONV_TEXT.completed : CONV_TEXT.notYet}
                    {done && <span className="conv-card__best">{CONV_TEXT.best(b)}</span>}
                  </p>
                  <Button
                    className="conv-card__go"
                    variant={done ? 'outline' : 'primary'}
                    onClick={() => void navigate(scenePath(topic.id, s.k))}
                  >
                    {done ? CONV_TEXT.again : CONV_TEXT.start}
                  </Button>
                </li>
              );
            })}
          </ol>
        )}
      </main>
    </div>
  );
}
