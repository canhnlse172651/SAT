import { convTopic, drawableOf, storyDef } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { Button, HanziText, Icon, PinyinText, Skeleton } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { ChibiStage } from '../chibi/ChibiStage';
import { canWebGL } from '../chibi/webgl';
import { useGameStore } from '../game/game-store';
import { Figure2D } from '../village/Figure2D';
import { focusSoon, topicItem } from '../village/village-items';
import { useVillageStore } from '../village/village-store';
import { CONV_TEXT, scenePath } from './conversation-text';
import { type ConvEvent, logEvent } from './events';
import { PlacePicture } from './places';
import { todayCount, useProgressStore } from './progress-store';
import { StoryPage } from './StoryPage';
import { RESTAURANT_PATH } from './story-text';
import './conversation.css';

/**
 * S29 — the index of one topic 2 – 8 of Phố giao tiếp (owner decision 2026-11-27): the place's picture behind, the HV's
 * own chibi on the left, the topic's 3 situations on the right — each learnt on its own on S30 — with today's status ("Hôm nay: Đã hoàn thành" / "Hôm nay: Chưa học", back to 0 at 00:00 Vietnam time) and the
 * lifetime "Lần tốt nhất". Nothing is locked. "Quay lại" goes to S26 at this topic's door (AC-3.6, AC-2.5).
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
  const today = useProgressStore((s) => s.today);
  const load = useProgressStore((s) => s.load);
  const home = useGameStore((s) => s.home);
  const homeStatus = useGameStore((s) => s.status);
  const loadHome = useGameStore((s) => s.load);
  const title = useRef<HTMLHeadingElement>(null);

  // a topic switched to the 3D story (V26-61, REQ-27) is played on S31 at this address; the restaurant keeps its own
  // (V26-64: "Sân bay" is a story-only topic like the restaurant, but it is played at this address)
  const restaurant = topic?.id === 'nha-hang';
  const story = !!topic && !restaurant && !!storyDef(topic.id);
  const index = !!topic && !restaurant && !story;
  useEffect(() => {
    if (index) void load();
  }, [index, load]);
  useEffect(() => {
    if (index && homeStatus === 'idle') void loadHome();
  }, [index, homeStatus, loadHome]);
  // V26-57 NFR-10: an S29 opening names its source — "Sân bay", "Ga tàu", a street building, the list, a card or a link
  const source = (location.state as { source?: ConvEvent['source'] } | null)?.source ?? 'link';
  useEffect(() => {
    if (!topic || story) return;
    // the restaurant's old S29 link forwards to its S31 (AC-14.2); its S31 logs the opening itself
    if (restaurant) void logEvent({ type: 'redirect', situationId: topic.id });
    else void logEvent({ type: 'topicOpen', situationId: topic.id, source });
    // once per topic opened, not on every state change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic?.id]);
  useEffect(() => {
    if (status === 'ok') focusSoon(() => title.current);
  }, [status]);

  // Nhà hàng is the continuous 3D story S31 (V26-55); its S29 link opens S31 (AC-14.2)
  if (restaurant) return <Navigate to={RESTAURANT_PATH} replace state={location.state} />;
  if (topic && story) return <StoryPage topic={topic.id} />;
  if (!topic) return <NotFoundPage />;

  const back = () => {
    // AC-2.5: S26 puts the chibi at this topic's door and focuses it (or its list item / 2D card)
    const village = useVillageStore.getState();
    village.setLastItem(topicItem(topic.n));
    const fromMap = (location.state as { fromMap?: boolean } | null)?.fromMap === true;
    if (fromMap && location.key !== 'default') void navigate(-1);
    else void navigate('/giai-tri', { replace: true });
  };

  const figure = drawableOf(home?.figure ?? null);
  const total = topic.situations.length;
  const doneToday = todayCount(today, topic.id);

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
      <main className="conv-index">
        <PlacePicture topic={topic.id} />
        <section className="conv-index__hero" aria-label={CONV_TEXT.yourChibi}>
          <figure className="conv-index__chibi">
            {canWebGL() ? (
              <ChibiStage figure={figure} height={260} className="conv-index__stage" />
            ) : (
              <Figure2D figure={figure} />
            )}
          </figure>
          <div className="conv-index__topic">
            <p className="conv-index__zh">
              <HanziText serif={false} className="conv-zh">
                {topic.hanzi}
              </HanziText>{' '}
              <PinyinText className="conv-py">{topic.pinyin}</PinyinText>
            </p>
            <p className="conv-index__desc">{topic.description}</p>
          </div>
        </section>
        <section className="conv-index__panel" aria-labelledby="conv-index-list">
          <h2 id="conv-index-list" className="conv-index__h">
            {CONV_TEXT.listTitle}
          </h2>
          {status === 'ok' && (
            <p className="conv-index__done" data-today={doneToday}>
              {CONV_TEXT.doneToday(doneToday, total)}
            </p>
          )}
          {status === 'error' ? (
            <div className="conv-error" role="alert">
              <p>{CONV_TEXT.loadFailed}</p>
              <Button onClick={() => void load()}>{CONV_TEXT.retry}</Button>
            </div>
          ) : status !== 'ok' ? (
            <Skeleton />
          ) : (
            <ol className="conv-list">
              {topic.situations.map((s) => {
                const b = best[s.id];
                const done = today[s.id] === true;
                return (
                  <li
                    key={s.id}
                    className={done ? 'conv-item conv-item--done' : 'conv-item'}
                    data-situation={s.id}
                  >
                    <span className="conv-item__k" aria-hidden="true">
                      {done ? <Icon name="check" size={18} /> : s.k}
                    </span>
                    <div className="conv-item__body">
                      <h3 className="conv-item__name">
                        <span className="sr-only">{CONV_TEXT.situation(s.k)}: </span>
                        {s.name}
                      </h3>
                      <p className="conv-item__zh">
                        <HanziText serif={false}>{s.hanzi}</HanziText>{' '}
                        <PinyinText>{s.pinyin}</PinyinText>
                      </p>
                      <p className="conv-item__meta">
                        <span className="conv-item__level">{CONV_TEXT.level(s.level)}</span>
                        <span>{CONV_TEXT.role(s.you)}</span>
                      </p>
                      <p className="conv-item__goal">{s.goal}</p>
                      <p className="conv-item__status" data-status={done ? 'done' : 'todo'}>
                        <Icon name={done ? 'check' : 'clock'} size={16} />
                        {done ? CONV_TEXT.doneTodayItem : CONV_TEXT.notYetToday}
                        {b !== undefined && (
                          <span className="conv-item__best">{CONV_TEXT.best(b)}</span>
                        )}
                      </p>
                    </div>
                    <Button
                      className="conv-item__go"
                      variant={done ? 'outline' : 'primary'}
                      aria-label={`${done ? CONV_TEXT.again : CONV_TEXT.start} ${s.name}`}
                      onClick={() => void navigate(scenePath(topic.id, s.k))}
                    >
                      {done ? CONV_TEXT.again : CONV_TEXT.start}
                    </Button>
                  </li>
                );
              })}
            </ol>
          )}
          <p className="conv-index__note">{CONV_TEXT.resetNote}</p>
        </section>
      </main>
    </div>
  );
}
