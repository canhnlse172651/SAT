import {
  CITY_BUBBLE_MAX,
  CITY_TEXT,
  type CityPoint,
  ITEM_PLANS,
  METRE,
  NEAR_UNITS,
  SPAWN,
  clampVisible,
  drawableOf,
  positionAt,
} from '@sat/shared';
import {
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { ConfirmDialog } from '../../components';
import type { OthersView, VillageHandle } from '../village/city-scene';
import type { ItemId } from '../village/village-items';
import { connectCity, type CityConnection } from './city-client';
import { useCityStore, type OtherPlayer } from './city-store';
import { ChannelPanel, PrivateChatPanel } from './CityPanels';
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
const WIDE = 1024;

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
 * Mounted on S26 in 3D and 2D; while the loading screen is up (`active` false) the HV is not in the city (AC-1.4).
 */
export function CityLayer({
  mode,
  active,
  start,
  scene,
  barSlot,
  ref,
}: {
  mode: '3d' | '2d';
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
  const invite = useCityStore((s) => s.invite);
  const block = useCityStore((s) => s.block);
  const conn = useRef<CityConnection | null>(null);
  const sceneRef = useRef(scene);
  const root = useRef<HTMLDivElement>(null);
  const tags = useRef(new Map<string, HTMLDivElement>());
  const [near, setNear] = useState<string[]>([]);
  const [confirmBlock, setConfirmBlock] = useState<{ id: string; name: string } | null>(null);
  const [wide, setWide] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= WIDE,
  );
  // the chat folded on a phone (by its id: a new private chat opens expanded)
  const [foldedChat, setFoldedChat] = useState<string | null>(null);
  const chatMin = chat !== null && foldedChat === chat.id;
  useEffect(() => {
    sceneRef.current = scene;
  }, [scene]);

  // AC-4.2: "Kênh chung" collapsed on phones, open from 1024 px, unless the HV chose before on this device
  const channelDefault = (): boolean => {
    try {
      const saved = localStorage.getItem('sat.city.channel');
      if (saved) return saved === 'open';
    } catch {
      // ignore
    }
    return typeof window !== 'undefined' && window.innerWidth >= WIDE;
  };

  /* ---------- connection (REQ-1, REQ-9) ---------- */
  useEffect(() => {
    if (!active) return;
    useCityStore.getState().reset(mode, channelDefault());
    const startAt = start ? ITEM_PLANS[start].door : SPAWN;
    const c = connectCity({
      mode,
      position: () => (mode === '2d' ? SPAWN : (sceneRef.current?.ownPosition() ?? startAt)),
    });
    conn.current = c;
    return () => {
      c.stop(true);
      conn.current = null;
    };
    // the start building is read once per connection
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, mode]);

  useEffect(() => {
    const onResize = () => setWide(window.innerWidth >= WIDE);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  /* ---------- the other HVs on the map (their walks reach the scene without a render — NFR-3) ---------- */
  useEffect(() => {
    if (!scene) return;
    const push = (all: Record<string, OtherPlayer>) => {
      const now = performance.now();
      scene.setOthers(
        Object.values(all).map((p) => ({
          id: p.id,
          figure: drawableOf(p.figure),
          path: p.walk.path,
          startedAt: now - (p.walk.elapsed + (now - p.receivedAt)),
        })),
      );
    };
    push(useCityStore.getState().players);
    return useCityStore.subscribe((next, prev) => {
      if (next.players !== prev.players) push(next.players);
    });
  }, [scene]);
  useEffect(() => () => sceneRef.current?.setOthers([]), []);

  const anchors = useRef<OthersView>({});
  // what each name tag shows now: written only when it changes (100 tags every frame — NFR-3)
  const written = useRef(new WeakMap<HTMLElement, string>());
  const onOthers = useCallback((view: OthersView) => {
    anchors.current = view;
    for (const [id, el] of tags.current) {
      const a = view[id];
      const next = a?.visible
        ? `translate(${Math.round(a.x * 2) / 2}px, ${Math.round(a.y * 2) / 2}px) translate(-50%, -100%)`
        : 'hidden';
      if (written.current.get(el) === next) continue;
      written.current.set(el, next);
      if (next === 'hidden') {
        el.style.visibility = 'hidden';
        continue;
      }
      el.style.visibility = 'visible';
      el.style.transform = next;
    }
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      walk: (to) => conn.current?.walk(to),
      others: onOthers,
      otherTap: (id) => setCard(id),
    }),
    [onOthers, setCard],
  );

  /* ---------- "near" (§7: ≤ 3 map metres), checked 4 × a second ---------- */
  useEffect(() => {
    if (mode === '2d') return;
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
  }, [mode]);

  /* ---------- what the HV may do (AC-6.1, AC-6.7, AC-8.1, AC-8.4, AC-9.1, AC-11.4) ---------- */
  const online = status === 'online';
  const rulesOk = rules === 'ok';
  const meBusy = chat !== null || outgoing !== null || incoming !== null;
  const blockedIds = useMemo(() => new Set(blocks.map((b) => b.userId)), [blocks]);
  const isNear = useCallback((id: string) => mode === '2d' || near.includes(id), [mode, near]);
  const canChat = useCallback(
    (p: OtherPlayer) =>
      online && rulesOk && !meBusy && !p.busy && !blockedIds.has(p.id) && isNear(p.id),
    [online, rulesOk, meBusy, blockedIds, isNear],
  );
  const actions: PlayerActions = {
    canChat,
    near: (id) => mode === '3d' && near.includes(id),
    canGo: mode === '3d',
    onChat: (p) => {
      setCard(null);
      setListOpen(false);
      void invite(p.id, p.name);
    },
    onGo: (p) => {
      setCard(null);
      setListOpen(false);
      // the latest walk of that HV (the rendered list does not follow every walk)
      const at = where(useCityStore.getState().players[p.id] ?? p, clockNow());
      sceneRef.current?.walkToWorld(at.x, at.z);
    },
    onBlock: (id, name) => setConfirmBlock({ id, name }),
  };
  const order = (list: OtherPlayer[]) =>
    [...list].sort((a, b) => {
      const na = actions.near(a.id) ? 0 : 1;
      const nb = actions.near(b.id) ? 0 : 1;
      return na - nb || a.name.localeCompare(b.name, 'vi');
    });

  /* ---------- QA state (`[data-city]`) ---------- */
  useEffect(() => {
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
  // NFR-9: on phones only one panel is expanded — an open private chat folds "Kênh chung"
  const phoneChatOpen = !wide && chat !== null && !chatMin;

  return (
    <div ref={root} className="city-layer" data-mode={mode} data-city='{"connection":"connecting"}'>
      {barSlot &&
        online &&
        createPortal(
          <button type="button" className="city-online" onClick={() => setListOpen(true)}>
            <span className="city-online__dot" aria-hidden="true" />
            {CITY_TEXT.online(list.length + 1)}
          </button>,
          barSlot,
        )}
      {mode === '3d' && online && (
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
                onClick={() => setCard(p.id)}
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
      <div className="city-dock">
        {status !== 'idle' && status !== 'replaced' && !phoneChatOpen && (
          <ChannelPanel canSend={canSend} onBlock={(id, name) => setConfirmBlock({ id, name })} />
        )}
        <PrivateChatPanel
          canSend={canSend}
          minimised={!wide && chatMin}
          collapsible={!wide}
          onToggle={() => setFoldedChat(chatMin ? null : (chat?.id ?? null))}
          onBlock={(id, name) => setConfirmBlock({ id, name })}
        />
      </div>
      <WaitingLine />
      <RulesNotice />
      <PlayerCard actions={actions} />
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
