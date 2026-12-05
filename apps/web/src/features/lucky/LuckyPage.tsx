import { LUCKY_RULES } from '@sat/shared';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button, Icon, Skeleton } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { useDocumentTitle } from '../../lib/use-document-title';
import { focusSoon } from '../village/village-items';
import { useVillageStore } from '../village/village-store';
import { ConfirmBuyDialog } from './ConfirmBuyDialog';
import { DrawInfo } from './DrawInfo';
import { HistoryDialog } from './HistoryDialog';
import { LatestResult } from './LatestResult';
import { MyTickets } from './MyTickets';
import { NumberGrid } from './NumberGrid';
import { ResultDialog } from './ResultDialog';
import { RulesDialog } from './RulesDialog';
import { roomLeft, useLuckyStore } from './lucky-store';
import { LUCKY_TEXT } from './lucky-text';
import './lucky.css';
import { MissionNotice } from '../missions/MissionNotice';

/** How often S28 asks again while the latest draw is being held (NFR-3: the result shows ≤ 30 s after it is done). */
const POLL_MS = 5000;

function useMedia(query: string): boolean {
  const [on, setOn] = useState(() => window.matchMedia?.(query).matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const change = () => setOn(mq.matches);
    change();
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, [query]);
  return on;
}

type Box = 'confirm' | 'history' | 'rules' | 'rulesAuto' | 'result' | null;

/**
 * S28 "Cửa hàng số may mắn" (021): full window without the HV shell or cart icon (AC-1.1), the draw and its countdown,
 * the 100-number grid, the selection bar, "Vé của tôi", "Kết quả mới nhất" and the boxes "Xác nhận mua số", "Kết quả quay
 * số …", "Lịch sử quay số", "Cách chơi". From 1024 px: grid left, a column right (AC-4.3); narrower: one column, the
 * selection bar fixed at the bottom (AC-4.4, AC-4.5).
 */
export function LuckyPage() {
  useDocumentTitle(LUCKY_TEXT.title);
  useShellFocus(true);
  const navigate = useNavigate();
  const location = useLocation();
  const status = useLuckyStore((s) => s.status);
  const data = useLuckyStore((s) => s.data);
  const offsetMs = useLuckyStore((s) => s.offsetMs);
  const selected = useLuckyStore((s) => s.selected);
  const message = useLuckyStore((s) => s.message);
  const buying = useLuckyStore((s) => s.buying);
  const load = useLuckyStore((s) => s.load);
  const toggle = useLuckyStore((s) => s.toggle);
  const buy = useLuckyStore((s) => s.buy);
  const rollover = useLuckyStore((s) => s.rollover);
  const markSeen = useLuckyStore((s) => s.markSeen);
  const markRules = useLuckyStore((s) => s.markRules);
  const loadHistory = useLuckyStore((s) => s.loadHistory);
  const reset = useLuckyStore((s) => s.reset);
  const wide = useMedia('(min-width: 1024px)');
  const tenCols = useMedia('(min-width: 768px)');
  const [box, setBox] = useState<Box>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const settled = useRef(false);

  // a fresh state each opening; leaving drops the numbers chosen but not bought (AC-1.5)
  useEffect(() => {
    reset();
    void load();
    return () => reset();
  }, [load, reset]);

  // the title takes the focus once loaded; then the boxes that open by themselves (AC-14.1, AC-12.4, AC-16.3)
  useEffect(() => {
    if (status !== 'ok' || settled.current) return;
    settled.current = true;
    focusSoon(() => title.current);
  }, [status]);
  useEffect(() => {
    if (!data || box || !settled.current) return;
    const timer = window.setTimeout(() => {
      if (!data.rulesSeen) setBox('rulesAuto');
      else if (data.unseen) setBox('result');
    }, 120);
    return () => window.clearTimeout(timer);
  }, [data, box]);

  // while the latest draw is being held, ask again until its result is there (AC-12.2)
  const drawing = data?.latest.status === 'drawing';
  useEffect(() => {
    if (!drawing) return;
    const timer = window.setInterval(() => void load({ quiet: true }), POLL_MS);
    return () => window.clearInterval(timer);
  }, [drawing, load]);
  const m = roomLeft(data);
  const n = selected.length;
  // AC-16.2: the result of a draw that finished while S28 was open is announced once
  const resultShown = useLuckyStore((st) => st.resultShown);
  const back = () => {
    // 021 AC-2.4: S26 puts the chibi at this shop's door, back to it, and focuses the building (or its list item)
    useVillageStore.getState().setLastItem('lucky');
    // AC-1.5: back to S26 — the map entry is the previous page when S28 was opened from it
    const fromMap = (location.state as { fromMap?: boolean } | null)?.fromMap === true;
    if (fromMap && location.key !== 'default') void navigate(-1);
    else void navigate('/giai-tri', { replace: true });
  };

  const balance = data?.balance ?? 0;
  const total = n * LUCKY_RULES.price;
  const bought = data?.open.tickets ?? [];
  const canBuy = !!data && n > 0 && n <= m && total <= balance && !buying;
  const stateLines: string[] = [];
  if (data) {
    if (bought.length >= LUCKY_RULES.maxTickets) stateLines.push(LUCKY_TEXT.full);
    else if (bought.length > 0) stateLines.push(LUCKY_TEXT.bought(bought.length));
    if (n > 0 && total > balance) stateLines.push(LUCKY_TEXT.needMore(total - balance));
    else if (n === 0 && balance < LUCKY_RULES.price) stateLines.push(LUCKY_TEXT.needMin);
  }

  const bar = data && (
    <section
      className={wide ? 'lucky-select' : 'lucky-select lucky-select--dock'}
      aria-label={LUCKY_TEXT.grid}
    >
      <div className="lucky-select__row">
        <p className="lucky-select__count">{LUCKY_TEXT.chosen(n, m)}</p>
        <p className="lucky-select__total">{LUCKY_TEXT.total(n)}</p>
        <Button className="lucky-select__buy" disabled={!canBuy} onClick={() => setBox('confirm')}>
          {LUCKY_TEXT.buy}
        </Button>
      </div>
      {stateLines.map((line) => (
        <p key={line} className="lucky-select__line">
          {line}
        </p>
      ))}
      {message && (
        <p
          className={`lucky-select__msg lucky-select__msg--${message.kind}`}
          key={message.at}
          data-kind={message.kind}
        >
          {message.text}
        </p>
      )}
    </section>
  );
  const tools = (
    <div className={wide ? 'lucky-tools' : 'lucky-tools lucky-tools--end'}>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          void loadHistory();
          setBox('history');
        }}
      >
        <Icon name="clock" size={16} />
        {LUCKY_TEXT.history}
      </Button>
      <Button variant="outline" size="sm" onClick={() => setBox('rules')}>
        <Icon name="info" size={16} />
        {LUCKY_TEXT.rules}
      </Button>
    </div>
  );

  let body: ReactNode;
  if (status === 'error' && !data)
    body = (
      <div className="lucky-error" role="alert">
        <p>{LUCKY_TEXT.loadFailed}</p>
        <Button onClick={() => void load()}>{LUCKY_TEXT.retry}</Button>
      </div>
    );
  else if (!data)
    body = (
      <div className="lucky-loading">
        <Skeleton />
      </div>
    );
  else {
    const draw = (
      <DrawInfo
        day={data.open.day}
        drawAt={data.open.drawAt}
        offsetMs={offsetMs}
        onZero={() => {
          rollover();
          void load({ quiet: true });
        }}
      />
    );
    const grid = (
      <section className="lucky-card lucky-pick" aria-labelledby="lucky-grid-title">
        <h2 id="lucky-grid-title" className="lucky-card__title">
          {LUCKY_TEXT.grid}
        </h2>
        <NumberGrid cols={tenCols ? 10 : 5} selected={selected} bought={bought} onToggle={toggle} />
      </section>
    );
    const mine = <MyTickets day={data.open.day} tickets={bought} />;
    const latest = <LatestResult latest={data.latest} />;
    body = wide ? (
      <div className="lucky-body lucky-body--wide">
        <div className="lucky-body__main">{grid}</div>
        <div className="lucky-body__side">
          {draw}
          {bar}
          {mine}
          {latest}
        </div>
      </div>
    ) : (
      <div className="lucky-body">
        {draw}
        {latest}
        {grid}
        {mine}
        {tools}
        {bar}
      </div>
    );
  }

  return (
    <div
      className="lucky"
      data-screen="S28"
      data-lucky={JSON.stringify({
        status,
        openDay: data?.open.day ?? null,
        latest: data
          ? { day: 'day' in data.latest ? data.latest.day : null, status: data.latest.status }
          : null,
        selected,
        tickets: bought,
        offsetMs,
      })}
    >
      <MissionNotice />
      <header className="lucky-bar">
        <Button variant="ghost" className="lucky-bar__back" onClick={back}>
          <Icon name="back" />
          {LUCKY_TEXT.back}
        </Button>
        <h1 ref={title} tabIndex={-1} className="lucky-bar__title">
          {LUCKY_TEXT.title}
        </h1>
        <div className="lucky-bar__end">
          {data && <p className="lucky-bar__balance">{LUCKY_TEXT.balance(balance)}</p>}
          {wide && data && tools}
        </div>
      </header>
      <main className="lucky-main">{body}</main>
      {/* AC-16.2: "Đã chọn {n}/{m}", each line of REQ-5 / REQ-7 / REQ-8 and a result that just came are announced; the
          countdown is not */}
      {data && (
        <p className="sr-only" aria-live="polite">
          {LUCKY_TEXT.chosen(n, m)}
        </p>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {message ? <span key={message.at}>{message.text}</span> : null}
      </p>
      <p className="sr-only" aria-live="polite">
        {resultShown ? <span key={resultShown}>{LUCKY_TEXT.resultShown}</span> : null}
      </p>
      {box === 'confirm' && data && (
        <ConfirmBuyDialog
          day={data.open.day}
          numbers={selected}
          busy={buying}
          onCancel={() => setBox(null)}
          onConfirm={() => {
            void buy().then(() => setBox(null));
          }}
        />
      )}
      {box === 'history' && <HistoryDialog onClose={() => setBox(null)} />}
      {(box === 'rules' || box === 'rulesAuto') && (
        <RulesDialog
          onClose={() => {
            if (box === 'rulesAuto') void markRules();
            setBox(null);
          }}
        />
      )}
      {box === 'result' && data?.unseen && (
        <ResultDialog
          result={data.unseen}
          onClose={() => {
            void markSeen(data.unseen?.day ?? '');
            setBox(null);
          }}
        />
      )}
    </div>
  );
}

