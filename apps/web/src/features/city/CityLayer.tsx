import {
  CITY_BUBBLE_MAX,
  CITY_TEXT,
  type CityPoint,
  ITEM_PLANS,
  METRE,
  NEAR_UNITS,
  SPAWN,
  clampVisible,
  type DrawableFigure,
  drawableOf,
  positionAt,
} from '@sat/shared';
import {
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useNavigation } from 'react-router';
import { ConfirmDialog } from '../../components';
import { qaHooksEnabled } from '../../lib/qa-hooks';
import type { OtherSpec, OthersView, VillageHandle } from '../village/city-scene';
import type { ItemId } from '../village/village-items';
import { connectCity, type CityConnection } from './city-client';
import { useCityStore, type OtherPlayer } from './city-store';
import { ChatIcon, ChatPanel } from './CityPanels';
import {
  BlockedSheet,
  ConnectionBanner,
  InviteDialog,
  PlayerCard,
  PlayersSheet,
  RulesNotice,
  WaitingLine,
  type PlayerActions,
} from './CityDialogs';
import { PlayerProfile } from './CityProfile';
import './city.css';

/** What 019's map tells the layer (set by `CityLayer`, called by `VillageMap`). */
export interface CityBridge {
  walk?: (to: CityPoint | null) => void;
  others?: (view: OthersView) => void;
  otherTap?: (id: string) => void;
}

/** At most this many floating "Trò chuyện" buttons, for the nearest HVs (AC-6.1). */
const FLOATING_CHATS = 3;
/** A floating name is cut here with "…" (NFR-9). */
const NAME_MAX = 24;
/** The stream opens this long after S26 is ready (well inside NFR-1's 2 s), see the connection effect. */
const CONNECT_DELAY_MS = 150;
/** A floating name is raised over at most this many tags it would cover (a crowd on one spot — NFR-3 cost bound). */
const STACK_MAX = 8;
/** Width (px) of the screen columns the placed tags are filed by (V26-99 P2-4). */
const TAG_COLUMN = 96;

/** The clock of the walks (liveness, not business time). */
const clockNow = () => performance.now();
const where = (p: OtherPlayer, now: number) =>
  positionAt(p.walk.path, p.walk.elapsed + (now - p.receivedAt));
const short = (name: string) => (name.length > NAME_MAX ? `${name.slice(0, NAME_MAX)}…` : name);

/** Who is in the city, with name and "busy" — not where they walk (the layer's render key, NFR-3). */
const rosterOf = (s: { players: Record<string, OtherPlayer> }): string =>
  Object.values(s.players)
    .map((p) => `${p.id}\u0001${p.name}\u0001${p.busy ? 1 : 0}`)
    .join('\u0002');

/**
 * 020 "Thành phố trực tuyến" on S26 (019): the other HVs of the workspace (drawn by 019's scene, named here), "Đang
 * online: {n}" in the bar, "Kênh chung", invitations and the private chat, blocks and the rules, the connection line.
 * Mounted on S26 with the 3D map; while the loading screen is up (`active` false) the HV is not in the city (AC-1.4).
 */
export function CityLayer({
  active,
  start,
  scene,
  barSlot,
  ref,
}: {
  active: boolean;
  /** The building the HV came back to (its door point is where the chibi stands, 019 AC-12.2). */
  start: ItemId | null;
  scene: VillageHandle | null;
  barSlot: HTMLElement | null;
  /** What the map calls: own walks, the other HVs' screen anchors, taps on them. */
  ref?: Ref<CityBridge>;
}) {
  const status = useCityStore((s) => s.status);
  // 020 NFR-3 (V26-48): a walk of another HV changes only its path — that goes straight to the scene (below), the layer
  // renders again only when who is in the city, a name or a "busy" changes
  const roster = useCityStore(rosterOf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const players = useMemo(() => useCityStore.getState().players, [roster]);
  const me = useCityStore((s) => s.me);
  const rules = useCityStore((s) => s.rules);
  const blocks = useCityStore((s) => s.blocks);
  const chat = useCityStore((s) => s.chat);
  const outgoing = useCityStore((s) => s.outgoing);
  const incoming = useCityStore((s) => s.incoming);
  const bubbles = useCityStore((s) => s.bubbles);
  const announce = useCityStore((s) => s.announce);
  const setListOpen = useCityStore((s) => s.setListOpen);
  const setCard = useCityStore((s) => s.setCard);
  const openProfile = useCityStore((s) => s.openProfile);
  const closeProfile = useCityStore((s) => s.closeProfile);
  const invite = useCityStore((s) => s.invite);
  const block = useCityStore((s) => s.block);
  const conn = useRef<CityConnection | null>(null);
  const sceneRef = useRef(scene);
  const root = useRef<HTMLDivElement>(null);
  const tags = useRef(new Map<string, HTMLDivElement>());
  const [near, setNear] = useState<string[]>([]);
  const [confirmBlock, setConfirmBlock] = useState<{ id: string; name: string } | null>(null);
  const channelOpen = useCityStore((s) => s.channelOpen);
  const chatOpen = useCityStore((s) => s.chatOpen);
  const unread = useCityStore((s) => s.unread);
  const chatUnread = useCityStore((s) => s.chatUnread);
  const setChannelOpen = useCityStore((s) => s.setChannelOpen);
  const setChatOpen = useCityStore((s) => s.setChatOpen);
  useEffect(() => {
    sceneRef.current = scene;
  }, [scene]);

  /* ---------- connection (REQ-1, REQ-9) ---------- */
  // AC-1.4 (QA TC-004, TC-039): once a navigation away from S26 has started (lobby, Store, "Quay lại"…) the HV leaves
  // the city at once, and no stream is opened on the way out
  const leaving = useNavigation().state !== 'idle';
  const live = active && !leaving;
  useEffect(() => {
    if (!live) return;
    // AC-4.2 (V26-49): no chat panel is open when S26 opens
    useCityStore.getState().reset();
    const startAt = start ? ITEM_PLANS[start].door : SPAWN;
    const here = window.location.pathname;
    let c: CityConnection | null = null;
    // opened a moment later: when S26 ends its loading screen and changes page in the same step, the layer is gone
    // (or the address has changed) before a stream would have joined the city behind the HV's back
    const timer = window.setTimeout(() => {
      if (window.location.pathname !== here) return;
      c = connectCity({ position: () => sceneRef.current?.ownPosition() ?? startAt });
      conn.current = c;
    }, CONNECT_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      if (c) c.stop(true);
      else useCityStore.getState().setStatus('idle');
      conn.current = null;
    };
    // the start building is read once per connection
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  /* ---------- NFR-9: the input stays above a phone's virtual keyboard ---------- */
  const dock = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    const el = dock.current;
    if (!vv || !el) return;
    // the visible part of the window (visual viewport) and how much of the window's bottom the keyboard covers
    const update = () => {
      const covered = Math.max(0, window.innerHeight - (vv.offsetTop + vv.height));
      el.style.setProperty('--city-kb', `${Math.round(covered)}px`);
      el.style.setProperty('--city-vvh', `${Math.round(vv.height)}px`);
    };
    // V26-99: first read in the next frame — reading the viewport here forced the page's first full layout into S26's
    // mount task (~240 ms on mid)
    const first = requestAnimationFrame(update);
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      cancelAnimationFrame(first);
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, []);

  /* ---------- the other HVs on the map (their walks reach the scene without a render — NFR-3) ---------- */
  useEffect(() => {
    if (!scene) return;
    // V26-99 P2-4: one decoded figure object per figure code (the scene compares figures by identity first)
    const figures = new Map<string | null, DrawableFigure>();
    const figureOf = (code: string | null) => {
      let fig = figures.get(code);
      if (!fig) {
        fig = drawableOf(code);
        figures.set(code, fig);
      }
      return fig;
    };
    const specOf = (p: OtherPlayer, now: number): OtherSpec => ({
      id: p.id,
      figure: figureOf(p.figure),
      path: p.walk.path,
      startedAt: now - (p.walk.elapsed + (now - p.receivedAt)),
    });
    // the store replaces only the record of the HV that changed: only those reach the scene
    let shown = useCityStore.getState().players;
    const now0 = performance.now();
    scene.setOthers(Object.values(shown).map((p) => specOf(p, now0)));
    return useCityStore.subscribe((next) => {
      const all = next.players;
      if (all === shown) return;
      const now = performance.now();
      const changed: OtherSpec[] = [];
      for (const id in all) {
        const p = all[id];
        if (p && shown[id] !== p) changed.push(specOf(p, now));
      }
      const gone: string[] = [];
      for (const id in shown) if (!(id in all)) gone.push(id);
      shown = all;
      if (gone.length) scene.removeOthers(gone);
      if (changed.length) scene.upsertOthers(changed);
    });
  }, [scene]);
  useEffect(() => () => sceneRef.current?.setOthers([]), []);

  const anchors = useRef<OthersView>({});
  // what each name tag shows now: written only when it changes (100 tags every frame — NFR-3)
  const written = useRef(new WeakMap<HTMLElement, string>());
  // each tag's size, measured once per render of the layer (a name, "Đang bận" or the floating "Trò chuyện" changes it)
  const sizes = useRef(new WeakMap<HTMLElement, { w: number; h: number }>());
  useLayoutEffect(() => {
    sizes.current = new WeakMap();
  });
  const onOthers = useCallback((view: OthersView) => {
    anchors.current = view;
    const write = (el: HTMLElement, next: string) => {
      if (written.current.get(el) === next) return;
      written.current.set(el, next);
      if (next === 'hidden') {
        el.style.visibility = 'hidden';
        return;
      }
      el.style.visibility = 'visible';
      el.style.transform = next;
    };
    const shown: { id: string; el: HTMLElement; x: number; y: number; w: number; h: number }[] = [];
    for (const [id, el] of tags.current) {
      const a = view[id];
      if (!a?.visible) {
        write(el, 'hidden');
        continue;
      }
      let size = sizes.current.get(el);
      if (!size) {
        size = { w: el.offsetWidth, h: el.offsetHeight };
        sizes.current.set(el, size);
      }
      shown.push({ id, el, x: a.x, y: a.y, ...size });
    }
    // HVs standing on one spot (everybody enters at the plaza): a tag that would cover the tag of an HV nearer the
    // bottom of the screen is raised above it, so every floating name and "Trò chuyện" stays visible and clickable
    shown.sort((p, q) => q.y - p.y || (p.id < q.id ? -1 : 1));
    // V26-99 P2-4: the tags placed so far, filed by screen column — a tag is checked against its columns only (not
    // against every tag), the first placed one that it covers wins as before
    const columns = new Map<number, { i: number; l: number; r: number; t: number; b: number }[]>();
    let placedCount = 0;
    for (const t of shown) {
      let y = t.y;
      if (t.id !== '@me') {
        const l = t.x - t.w / 2;
        const r = t.x + t.w / 2;
        const c0 = Math.floor(l / TAG_COLUMN);
        const c1 = Math.floor(r / TAG_COLUMN);
        for (let k = 0; k < STACK_MAX; k++) {
          let hit: { i: number; t: number } | null = null;
          for (let c = c0; c <= c1; c++)
            for (const p of columns.get(c) ?? [])
              if (r > p.l && l < p.r && y > p.t && y - t.h < p.b && (!hit || p.i < hit.i)) hit = p;
          if (!hit) break;
          y = hit.t;
        }
        const rect = { i: placedCount++, l, r, t: y - t.h, b: y };
        for (let c = c0; c <= c1; c++) {
          const list = columns.get(c);
          if (list) list.push(rect);
          else columns.set(c, [rect]);
        }
      }
      write(
        t.el,
        `translate(${Math.round(t.x * 2) / 2}px, ${Math.round(y * 2) / 2}px) translate(-50%, -100%)`,
      );
    }
  }, []);

  /**
   * A tap on another HV (their chibi or floating name): within 3 map metres of one's own chibi right now (§7) it opens
   * their "Hồ sơ" card (V26-106, AC-16.1); farther away the player card of AC-3.1 as before (AC-16.2).
   */
  const openPlayer = useCallback(
    (id: string) => {
      const p = useCityStore.getState().players[id];
      const own = sceneRef.current?.ownPosition();
      if (!p) return;
      const at = where(p, clockNow());
      if (own && Math.hypot(at.x - own.x, at.z - own.z) <= NEAR_UNITS) void openProfile(id);
      else setCard(id);
    },
    [openProfile, setCard],
  );

  /**
   * AC-16.6 (QA 2026-12-10 TC-123): while a "Hồ sơ" box is open its transparent scrim covers the map, so a tap on another
   * HV's chibi would only close the box. A tap on the scrim that lands on another HV's chibi opens that HV instead — the
   * new box replaces the old one (or, farther than 3 m, the player card); any other tap outside still only closes it.
   */
  const profileId = useCityStore((s) => s.profile?.id ?? null);
  useEffect(() => {
    if (!profileId) return;
    const onClick = (e: MouseEvent) => {
      const t = e.target;
      if (!(t instanceof HTMLElement) || !t.classList.contains('overlay__scrim')) return;
      if (!t.parentElement?.querySelector(':scope > .overlay__panel.city-profile')) return;
      const map = document.querySelector('.village-map');
      const s = sceneRef.current;
      if (!map || !s) return;
      const box = map.getBoundingClientRect();
      const other = s.pickOther(e.clientX - box.left, e.clientY - box.top);
      if (!other || other === profileId) return;
      e.stopPropagation();
      e.preventDefault();
      openPlayer(other);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [profileId, openPlayer]);

  useImperativeHandle(
    ref,
    () => ({
      walk: (to) => conn.current?.walk(to),
      others: onOthers,
      otherTap: openPlayer,
    }),
    [onOthers, openPlayer],
  );

  /* ---------- "near" (§7: ≤ 3 map metres), checked 4 × a second ---------- */
  useEffect(() => {
    const timer = window.setInterval(() => {
      const s = sceneRef.current;
      const state = useCityStore.getState();
      if (!s) return;
      const own = s.ownPosition();
      const now = performance.now();
      const list = Object.values(state.players)
        .map((p) => {
          const at = where(p, now);
          return { id: p.id, d: Math.hypot(at.x - own.x, at.z - own.z) };
        })
        .filter((x) => x.d <= NEAR_UNITS)
        .sort((a, b) => a.d - b.d)
        .map((x) => x.id);
      setNear((old) => (old.join() === list.join() ? old : list));
    }, 250);
    return () => window.clearInterval(timer);
  }, []);

  /* ---------- what the HV may do (AC-6.1, AC-6.7, AC-8.1, AC-8.4, AC-9.1, AC-11.4) ---------- */
  const online = status === 'online';
  const rulesOk = rules === 'ok';
  const meBusy = chat !== null || outgoing !== null || incoming !== null;
  const blockedIds = useMemo(() => new Set(blocks.map((b) => b.userId)), [blocks]);
  const isNear = useCallback((id: string) => near.includes(id), [near]);
  const canChat = useCallback(
    (p: OtherPlayer) =>
      online && rulesOk && !meBusy && !p.busy && !blockedIds.has(p.id) && isNear(p.id),
    [online, rulesOk, meBusy, blockedIds, isNear],
  );
  const actions: PlayerActions = {
    canChat,
    blocked: (id) => blockedIds.has(id),
    near: (id) => near.includes(id),
    onChat: (p) => {
      setCard(null);
      closeProfile();
      setListOpen(false);
      void invite(p.id, p.name);
    },
    onGo: (p) => {
      setCard(null);
      closeProfile();
      setListOpen(false);
      // the latest walk of that HV (the rendered list does not follow every walk)
      const at = where(useCityStore.getState().players[p.id] ?? p, clockNow());
      sceneRef.current?.walkToWorld(at.x, at.z);
    },
    onBlock: (id, name) => setConfirmBlock({ id, name }),
    onProfile: (p) => void openProfile(p.id),
  };
  const order = (list: OtherPlayer[]) =>
    [...list].sort((a, b) => {
      const na = actions.near(a.id) ? 0 : 1;
      const nb = actions.near(b.id) ? 0 : 1;
      return na - nb || a.name.localeCompare(b.name, 'vi');
    });

  /* ---------- QA state (`[data-city]`): only under automation or `?qa=1` (V26-99) ---------- */
  useEffect(() => {
    if (!qaHooksEnabled()) return;
    const timer = window.setInterval(() => {
      const s = useCityStore.getState();
      const now = performance.now();
      const own = sceneRef.current?.ownPosition() ?? null;
      root.current?.setAttribute(
        'data-city',
        JSON.stringify({
          connection: s.status,
          online: s.status === 'online' ? Object.keys(s.players).length + 1 : null,
          me: s.me,
          metre: METRE,
          rules: s.rules,
          own,
          players: Object.values(s.players).map((p) => {
            const at = where(p, now);
            const a = anchors.current[p.id];
            return {
              id: p.id,
              name: p.name,
              x: Math.round(at.x * 100) / 100,
              z: Math.round(at.z * 100) / 100,
              walking: at.walking,
              busy: p.busy,
              near: near.includes(p.id),
              sx: a?.visible ? Math.round(a.bx) : null,
              sy: a?.visible ? Math.round(a.by) : null,
            };
          }),
          invite: { out: s.outgoing?.to ?? null, in: s.incoming?.from.id ?? null },
          chat: s.chat
            ? { with: s.chat.with.id, lines: s.chat.lines.length, ended: s.chat.ended }
            : null,
          channel: {
            count: s.messages.length,
            open: s.channelOpen,
            unread: s.unread,
            status: s.channelStatus,
          },
          bubbles: Object.keys(s.bubbles),
          blocks: s.blocks.map((b) => b.userId),
          // V26-106: the open "Hồ sơ" card
          profile: s.profile ? { id: s.profile.id, status: s.profile.status } : null,
        }),
      );
    }, 200);
    return () => window.clearInterval(timer);
  }, [near]);

  const list = Object.values(players);
  const floating = new Set(
    near.filter((id) => players[id] && canChat(players[id])).slice(0, FLOATING_CHATS),
  );
  const canSend = online && rulesOk;
  // V26-49: the chat lives behind round buttons, at most one panel open (AC-7.12, NFR-9)
  const channelReady = status !== 'idle' && status !== 'replaced';
  const open = channelReady && channelOpen ? 'channel' : chat && chatOpen ? 'chat' : 'none';

  return (
    <div ref={root} className="city-layer" data-city='{"connection":"connecting"}'>
      {barSlot &&
        online &&
        createPortal(
          <button type="button" className="city-online" onClick={() => setListOpen(true)}>
            <span className="city-online__dot" aria-hidden="true" />
            {CITY_TEXT.online(list.length + 1)}
          </button>,
          barSlot,
        )}
      {online && (
        <div className="city-tags" aria-hidden={false}>
          {list.map((p) => (
            <div
              key={p.id}
              className="city-tag"
              ref={(el) => {
                if (el) tags.current.set(p.id, el);
                else tags.current.delete(p.id);
              }}
              style={{ visibility: 'hidden' }}
            >
              {bubbles[p.id] && (
                <p className="city-bubble" role="presentation">
                  {clampVisible(bubbles[p.id]?.text ?? '', CITY_BUBBLE_MAX)}
                  {(bubbles[p.id]?.text.length ?? 0) > CITY_BUBBLE_MAX ? '…' : ''}
                </p>
              )}
              {floating.has(p.id) && (
                <button
                  type="button"
                  className="city-tag__chat"
                  onClick={() => actions.onChat(p)}
                  aria-label={`${CITY_TEXT.chat} với ${p.name}`}
                >
                  {CITY_TEXT.chat}
                </button>
              )}
              <button
                type="button"
                className="city-tag__name"
                title={p.name}
                onClick={() => openPlayer(p.id)}
              >
                {short(p.name)}
                {p.busy && <span className="city-tag__busy">{CITY_TEXT.busy}</span>}
              </button>
            </div>
          ))}
          {me && bubbles[me] && (
            <div
              className="city-tag city-tag--me"
              ref={(el) => {
                if (el) tags.current.set('@me', el);
                else tags.current.delete('@me');
              }}
              style={{ visibility: 'hidden' }}
            >
              <p className="city-bubble" role="presentation">
                {clampVisible(bubbles[me]?.text ?? '', CITY_BUBBLE_MAX)}
                {(bubbles[me]?.text.length ?? 0) > CITY_BUBBLE_MAX ? '…' : ''}
              </p>
            </div>
          )}
        </div>
      )}
      <ConnectionBanner
        onRetry={() => conn.current?.retry()}
        onTakeover={() => conn.current?.takeover()}
      />
      <div ref={dock} className="city-dock" data-open={open}>
        {channelReady && (
          <ChatPanel canSend={canSend} onBlock={(id, name) => setConfirmBlock({ id, name })} />
        )}
        {/* V26-51 (AC-13.8): no round chat button while the panel is open — its tabs take their place */}
        <div className="city-icons">
          {channelReady && open === 'none' && (
            <ChatIcon
              kind="channel"
              label={CITY_TEXT.channel}
              count={unread}
              onOpen={() => setChannelOpen(true)}
            />
          )}
          {chat && open === 'none' && (
            <ChatIcon
              kind="chat"
              label={CITY_TEXT.chatWith(chat.with.name)}
              count={chatUnread}
              onOpen={() => setChatOpen(true)}
            />
          )}
        </div>
      </div>
      <WaitingLine />
      <RulesNotice />
      <PlayerCard actions={actions} />
      <PlayerProfile actions={actions} />
      <PlayersSheet actions={actions} order={order} />
      <BlockedSheet />
      <InviteDialog />
      <ConfirmDialog
        open={confirmBlock !== null}
        title={CITY_TEXT.block}
        message={confirmBlock ? CITY_TEXT.blockConfirm(confirmBlock.name) : ''}
        confirmLabel={CITY_TEXT.block}
        cancelLabel={CITY_TEXT.cancel}
        tone="danger"
        onConfirm={() => {
          const b = confirmBlock;
          setConfirmBlock(null);
          if (b) void block(b.id, b.name);
        }}
        onCancel={() => setConfirmBlock(null)}
      />
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
