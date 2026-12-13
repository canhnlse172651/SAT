import {
  type LearnRanking,
  RANKING_MESSAGES as M,
  RANKING_PAGE_SIZE,
  type RankingTopRow,
  formatScore,
} from '@sat/shared';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  Avatar,
  BottomSheet,
  Button,
  ErrorState,
  Icon,
  IconButton,
  Pagination,
  SegmentedControl,
  Skeleton,
} from '../../components';
import { useDocumentTitle } from '../../lib/use-document-title';
import { WIDE_QUERY, useMediaQuery, usePrefersReducedMotion } from '../../lib/use-media-query';
import { myProfilePath, studentProfilePath } from '../classes/paths';
import { useSessionStore } from '../session/session-store';
import { MyScore } from './MyScore';
import { Podium } from './Podium';
import { readStageHeight } from './podium-layout';
import { RankBadge } from './rank-bits';
import { updatedText } from './rank-format';
import { RankInfo } from './RankInfo';
import { lastViewedClass, useRankingStore } from './ranking-store';
import './scoring.css';

type Segment = 'rank' | 'mine';
const profileOf = (r: Pick<RankingTopRow, 'id' | 'me'>) =>
  r.me ? myProfilePath : studentProfilePath(r.id);

/**
 * "Xếp hạng": podium, the list of every other HV of N in pages of 10, then the own position (REQ-7, V26-116). From 1024 px
 * the stage shows every HV of N (AC-7.9); narrower, only the three podium figures (AC-7.31).
 */
function Board({ board }: { board: LearnRanking }) {
  const me = useSessionStore((s) => s.user);
  const wide = useMediaQuery(WIDE_QUERY);
  const reduce = usePrefersReducedMotion();
  const listTop = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const top = board.top;
  const onPodium = new Set(top.slice(0, 3).map((r) => r.id));
  // AC-7.1: the first three rows stand on the podium (labels, or cards without 3D); everyone else is listed below it.
  const listed = board.rows.filter((r) => !onPodium.has(r.id));
  const pageCount = Math.max(1, Math.ceil(listed.length / RANKING_PAGE_SIZE));
  // AC-7.30: "Làm mới" keeps the page, or the last one when the list got shorter.
  const shown = Math.min(page, pageCount);
  const rows = listed.slice((shown - 1) * RANKING_PAGE_SIZE, shown * RANKING_PAGE_SIZE);
  const figures = wide ? board.figures : { ...board.figures, crowd: [] };
  const goTo = (next: number) => {
    setPage(next);
    listTop.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <>
      {board.class.status === 'ended' && <p className="rk-banner">{M.ended}</p>}
      {/* AC-7.9: the stage shows every HV of N, also before anyone has a score (AC-7.31: only the podium when narrow). */}
      {board.total > 0 && <Podium top={top} figures={figures} profileOf={profileOf} />}
      {top.length ? (
        <>
          <div ref={listTop} className="rk-list" aria-label="Danh sách xếp hạng" role="list">
            {rows.map((r) => (
              <Link
                key={r.id}
                role="listitem"
                className={`rk-lrow${r.me ? ' rk-lrow--me' : ''}`}
                to={profileOf(r)}
              >
                <RankBadge rank={r.rank} />
                <Avatar name={r.name} src={r.avatarUrl ?? undefined} size="sm" />
                <span className="rk-lrow__name">
                  {r.name}
                  {r.me && <span className="rk-me">Bạn</span>}
                </span>
                {r.rank === null && <span className="sr-only">{M.noRank}</span>}
                <span className="rk-lrow__pts num">{formatScore(r.score)}</span>
                <span className="small muted">điểm</span>
              </Link>
            ))}
          </div>
          {pageCount > 1 && (
            <Pagination
              className="rk-pager"
              page={shown}
              pageCount={pageCount}
              onChange={goTo}
              keepFocus
            />
          )}
          <p className="rk-help">
            Mỗi trang {RANKING_PAGE_SIZE} bạn; chỉ tên và Điểm xếp hạng (0–100) của bạn cùng lớp.
          </p>
        </>
      ) : (
        <div className="empty">
          <h3>{M.nobodyYet}</h3>
        </div>
      )}
      <Link className="rk-pin" to={myProfilePath} aria-label="Vị trí của tôi">
        {board.me.rank ? (
          <>
            <RankBadge rank={board.me.rank} />
            <Avatar name={me?.displayName ?? ''} size="sm" />
            <span className="rk-pin__main">
              <span className="small muted">Vị trí của tôi</span>
              <span className="rk-pin__rank">{M.position(board.me.rank, board.total)}</span>
            </span>
            <span className="rk-pin__pts num">
              {formatScore(board.me.score)}
              <span className="small muted"> điểm</span>
            </span>
          </>
        ) : (
          <span className="rk-pin__main small">
            <b>Vị trí của tôi</b>
            <span>{M.unranked}</span>
          </span>
        )}
      </Link>
    </>
  );
}

/** S09 Bảng xếp hạng lớp (REQ-7, REQ-8, REQ-11, REQ-13). */
export function RankingPage() {
  useDocumentTitle('Xếp hạng');
  const [params, setParams] = useSearchParams();
  const classes = useRankingStore((s) => s.classes);
  const classesStatus = useRankingStore((s) => s.classesStatus);
  const board = useRankingStore((s) => s.board);
  const boardStatus = useRankingStore((s) => s.boardStatus);
  const loadClasses = useRankingStore((s) => s.loadClasses);
  const loadBoard = useRankingStore((s) => s.loadBoard);
  const [segment, setSegment] = useState<Segment>('rank');
  // AC-11.16: the Bài chosen in "Điểm của tôi" lives for this visit of S09 and this class only.
  const [pick, setPick] = useState<{ classId: string; lessonId: string } | null>(null);
  const [info, setInfo] = useState(false);

  // AC-8.3: `?lop=` (from S02) wins; else the class viewed last if still mine (AC-8.2); else the first one (AC-8.1).
  const requested = params.get('lop');
  const stored = lastViewedClass.get();
  const chosen =
    requested ?? (classes?.some((c) => c.id === stored) ? stored : (classes?.[0]?.id ?? null));

  // AC-11.16 / §11 clarification: changing class drops the Bài chosen before, so coming back to a class chooses
  // again by AC-11.14 (B → A must not keep A's old pick). Adjusted during render, not in an effect.
  const [pickClass, setPickClass] = useState(chosen);
  if (pickClass !== chosen) {
    setPickClass(chosen);
    setPick(null);
  }

  useEffect(() => {
    void loadClasses();
  }, [loadClasses]);

  // AC-13.3: opening S09 and changing class always load the newest data.
  useEffect(() => {
    if (chosen) void loadBoard(chosen);
  }, [chosen, loadBoard]);

  useEffect(() => {
    if (board) lastViewedClass.set(board.class.id);
  }, [board]);

  const refresh = () => {
    if (chosen) void loadBoard(chosen);
  };

  const head = (
    <div className="rk-head">
      <div className="rk-head__title">
        <h1>Xếp hạng</h1>
        <IconButton
          aria-label="Cách tính điểm"
          icon={<Icon name="info" size={22} />}
          onClick={() => setInfo(true)}
        />
      </div>
      {classes && classes.length > 1 && (
        <label className="rk-picker">
          <span className="small muted">Lớp</span>
          <select
            aria-label="Chọn lớp"
            value={chosen ?? ''}
            onChange={(e) => setParams({ lop: e.target.value })}
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <SegmentedControl<Segment>
        aria-label="Mục"
        className="rk-seg"
        value={segment}
        onChange={setSegment}
        options={[
          { value: 'rank', label: 'Xếp hạng' },
          { value: 'mine', label: 'Điểm của tôi' },
        ]}
      />
      <div className="rk-updated small">
        <span className="muted num">{board ? updatedText(board.loadedAt) : ''}</span>
        <Button variant="ghost" size="sm" onClick={refresh} disabled={boardStatus === 'loading'}>
          <Icon name="refresh" size={14} />
          Làm mới
        </Button>
      </div>
    </div>
  );

  // the placeholder takes the room the stage will take, so the page does not jump when it arrives
  const stageSkeleton = readStageHeight() ?? 'var(--rk-stage-h)';
  let body;
  if (classesStatus === 'error')
    body = <ErrorState title={M.loadError} message="" onRetry={() => void loadClasses()} />;
  else if (!classes && !requested) body = <Skeleton height={stageSkeleton} />;
  else if (!chosen)
    return (
      <div className="rk-page" data-screen="S09">
        <h1 className="sr-only">Xếp hạng</h1>
        <div className="empty rk-noclass">
          <h3>{M.noClass}</h3>
        </div>
      </div>
    );
  else if (boardStatus === 'notFound')
    body = (
      <div className="empty">
        <h3>{M.notFound}</h3>
      </div>
    );
  else if (boardStatus === 'error')
    body = <ErrorState title={M.loadError} message="" onRetry={refresh} />;
  else if (!board) body = <Skeleton height={stageSkeleton} />;
  else if (board.class.status === 'upcoming')
    body = (
      <div className="empty">
        <div className="empty__ill">
          <Icon name="clock" size={28} />
        </div>
        <h3>{M.upcoming(board.class.startDate)}</h3>
      </div>
    );
  else
    body =
      segment === 'rank' ? (
        <Board key={board.class.id} board={board} />
      ) : (
        <MyScore
          classId={board.class.id}
          lessonId={pick?.classId === board.class.id ? pick.lessonId : null}
          onLesson={(lessonId) => setPick({ classId: board.class.id, lessonId })}
          mine={board.mine}
          rank={board.me.rank}
          total={board.total}
        />
      );

  return (
    <div className="rk-page" data-screen="S09">
      {head}
      <div className="rk-body">{body}</div>
      <BottomSheet
        open={info}
        onClose={() => setInfo(false)}
        title="Cách tính điểm"
        footer={
          <Button block onClick={() => setInfo(false)}>
            Đã hiểu
          </Button>
        }
      >
        <RankInfo />
      </BottomSheet>
    </div>
  );
}
