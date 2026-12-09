import {
  CITY_ERROR_CODES,
  CITY_TEXT,
  type CityBlock,
  type CityChannelMessage,
  type CityEvent,
  type CityMe,
  type CityPlayer,
  type CityPlayerProfile,
  cityPlayerProfileSchema,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useToastStore } from '../toast/toast-store';

/** 24 h (AC-4.8). */
const DAY_MS = 24 * 60 * 60 * 1000;
/** Speech bubbles stay 5 s (AC-7.3). */
const BUBBLE_MS = 5000;

export type CityStatus = 'idle' | 'connecting' | 'online' | 'lost' | 'failed' | 'replaced';

/** Another HV in the city; `receivedAt` = `performance.now()` when its walk (with `elapsed`) arrived. */
export interface OtherPlayer extends CityPlayer {
  receivedAt: number;
}

export interface ChatLine {
  key: string;
  from: string;
  name: string;
  text: string;
  at: string;
  mine: boolean;
}

export interface PrivateChat {
  id: string;
  with: { id: string; name: string };
  lines: ChatLine[];
  /** "{Tên} đã rời cuộc trò chuyện." once the other side ended it (AC-7.6). */
  ended: boolean;
}

/** V26-106 (REQ-16): the "Hồ sơ" card of another HV, opened by a tap on them when near. */
export interface ProfileCard {
  id: string;
  status: 'loading' | 'ok' | 'error';
  data: CityPlayerProfile | null;
}

/** A refused send: the line shown under the input (REQ-5). */
export interface SendError {
  where: 'channel' | 'chat';
  text: string;
  /** For the rate limit: until when (ms, Date.now()) the countdown runs (AC-5.4). */
  until?: number;
}

interface CityState {
  status: CityStatus;
  cid: string | null;
  me: string | null;
  /** Server clock − device clock (ms), from `hello` / `tick` — for the 24 h rule (AC-4.8). */
  offset: number;
  players: Record<string, OtherPlayer>;
  rules: 'unknown' | 'needed' | 'ok';
  blocks: CityBlock[];
  channelStatus: 'idle' | 'loading' | 'ok' | 'error';
  messages: CityChannelMessage[];
  /** Messages of other HVs received while "Kênh chung" was folded to its round button (AC-4.6). */
  unread: number;
  /** "Kênh chung" open (V26-49: folded to its round button when S26 opens, AC-4.2). */
  channelOpen: boolean;
  /** The private chat's panel open, or folded to its round button (AC-7.9 – AC-7.12). */
  chatOpen: boolean;
  /** The partner's lines (and the "đã rời" line) received while the private chat was folded (AC-7.11). */
  chatUnread: number;
  outgoing: { inviteId: string; to: string; name: string } | null;
  incoming: { inviteId: string; from: { id: string; name: string } } | null;
  chat: PrivateChat | null;
  bubbles: Record<string, { text: string; until: number }>;
  /** Polite announcement for screen readers (AC-11.3). */
  announce: string;
  sendError: SendError | null;
  card: string | null;
  /** The "Hồ sơ" card (V26-106) — one card or "Hồ sơ" at a time. */
  profile: ProfileCard | null;
  listOpen: boolean;
  blockedOpen: boolean;

  reset(): void;
  handle(event: CityEvent): void;
  setStatus(status: CityStatus): void;
  loadMe(): Promise<void>;
  acceptRules(): Promise<void>;
  loadChannel(): Promise<void>;
  /** Opens (folding the private chat — one panel at a time, AC-7.12) or folds "Kênh chung". */
  setChannelOpen(open: boolean): void;
  /** Opens (folding "Kênh chung") or folds the private chat (AC-7.9, AC-7.10, AC-7.12). */
  setChatOpen(open: boolean): void;
  sendChannel(text: string): Promise<boolean>;
  invite(id: string, name: string): Promise<void>;
  accept(): Promise<void>;
  decline(): Promise<void>;
  cancelInvite(): Promise<void>;
  sendChat(text: string): Promise<boolean>;
  endChat(): Promise<void>;
  closeChat(): void;
  block(id: string, name: string): Promise<void>;
  unblock(id: string, name: string): Promise<void>;
  setCard(id: string | null): void;
  /** Opens the "Hồ sơ" card of `id` (closing the player card) and loads it (AC-16.1, AC-16.3). */
  openProfile(id: string): Promise<void>;
  /** "Thử lại" of the card. */
  loadProfile(): Promise<void>;
  closeProfile(): void;
  setListOpen(open: boolean): void;
  setBlockedOpen(open: boolean): void;
  clearSendError(): void;
  prune(): void;
}

const toast = (text: string, kind: 'success' | 'warn' | 'error' | 'info' = 'info') =>
  useToastStore.getState().push(text, kind);

const post = <T>(path: string, body?: unknown): Promise<T> =>
  apiRequest<T>(path, {
    method: 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  });

/** Merge by id, keep server order (sent time, then id) — no duplicates after a reconnect (AC-9.3, NFR-4). */
function mergeMessages(a: CityChannelMessage[], b: CityChannelMessage[]): CityChannelMessage[] {
  const map = new Map<string, CityChannelMessage>();
  for (const m of [...a, ...b]) map.set(m.id, m);
  return [...map.values()].sort((x, y) =>
    x.at === y.at ? (x.id < y.id ? -1 : 1) : x.at < y.at ? -1 : 1,
  );
}

export const useCityStore = create<CityState>()((set, get) => {
  /** Maps a refused city action to the §7 line naming the other HV. */
  const refusal = (err: unknown, name: string): string => {
    if (!(err instanceof ApiError)) return CITY_TEXT.sendFailed;
    switch (err.code) {
      case CITY_ERROR_CODES.BUSY:
        return CITY_TEXT.busyTry(name);
      case CITY_ERROR_CODES.LEFT:
        return CITY_TEXT.leftCity(name);
      case CITY_ERROR_CODES.TOO_FAR:
        return CITY_TEXT.comeCloser(name);
      default:
        return err.message;
    }
  };
  const sendFailure = (err: unknown, where: 'channel' | 'chat'): SendError => {
    if (err instanceof ApiError) {
      if (err.code === CITY_ERROR_CODES.RATE_LIMITED) {
        const s = Number((err.details as { waitSeconds?: number } | undefined)?.waitSeconds ?? 1);
        return { where, text: CITY_TEXT.tooFast(s), until: Date.now() + s * 1000 };
      }
      if (err.code === CITY_ERROR_CODES.MESSAGE_INVALID)
        return { where, text: CITY_TEXT.lengthRule };
      if (err.code === CITY_ERROR_CODES.PARTNER_OFFLINE) return { where, text: err.message };
    }
    return { where, text: CITY_TEXT.sendFailed };
  };

  return {
    status: 'idle',
    cid: null,
    me: null,
    offset: 0,
    players: {},
    rules: 'unknown',
    blocks: [],
    channelStatus: 'idle',
    messages: [],
    unread: 0,
    channelOpen: false,
    chatOpen: false,
    chatUnread: 0,
    outgoing: null,
    incoming: null,
    chat: null,
    bubbles: {},
    announce: '',
    sendError: null,
    card: null,
    profile: null,
    listOpen: false,
    blockedOpen: false,

    reset() {
      set({
        status: 'connecting',
        cid: null,
        me: null,
        players: {},
        outgoing: null,
        incoming: null,
        chat: null,
        bubbles: {},
        unread: 0,
        // AC-4.2 (V26-49): no chat panel open when S26 opens, whatever the HV did before
        channelOpen: false,
        chatOpen: false,
        chatUnread: 0,
        sendError: null,
        card: null,
        profile: null,
        listOpen: false,
        blockedOpen: false,
        announce: '',
      });
    },

    setStatus(status) {
      if (status === 'lost' || status === 'failed' || status === 'replaced') {
        // AC-9.1: others hidden while the link is down; a pending invitation cannot be answered
        set({ status, players: {}, incoming: null, card: null, profile: null });
      } else set({ status });
    },

    handle(e) {
      const now = performance.now();
      switch (e.type) {
        case 'hello': {
          const players: Record<string, OtherPlayer> = {};
          for (const p of e.players) players[p.id] = { ...p, receivedAt: now };
          set({ status: 'online', cid: e.cid, me: e.me, offset: e.now - Date.now(), players });
          return;
        }
        case 'tick':
          set({ offset: e.now - Date.now() });
          get().prune();
          return;
        case 'join':
          set((s) => ({
            players: { ...s.players, [e.player.id]: { ...e.player, receivedAt: now } },
          }));
          return;
        case 'leave': {
          const s = get();
          const gone = s.players[e.id];
          const players = { ...s.players };
          delete players[e.id];
          const shown = s.card === e.id || s.profile?.id === e.id;
          set({
            players,
            card: s.card === e.id ? null : s.card,
            profile: s.profile?.id === e.id ? null : s.profile,
          });
          // AC-3.5, AC-16.6: the open card / "Hồ sơ" closes with "{Tên} đã rời thành phố."
          if (gone && shown) toast(CITY_TEXT.leftCity(gone.name));
          return;
        }
        case 'move':
          set((s) => {
            const p = s.players[e.id];
            return p
              ? { players: { ...s.players, [e.id]: { ...p, walk: e.walk, receivedAt: now } } }
              : {};
          });
          return;
        case 'busy':
          set((s) => {
            const p = s.players[e.id];
            return p ? { players: { ...s.players, [e.id]: { ...p, busy: e.busy } } } : {};
          });
          return;
        case 'channel': {
          const s = get();
          if (s.blocks.some((b) => b.userId === e.message.userId)) return;
          const fresh = !s.messages.some((m) => m.id === e.message.id);
          set({
            messages: mergeMessages(s.messages, [e.message]),
            unread: !s.channelOpen && fresh && e.message.userId !== s.me ? s.unread + 1 : s.unread,
            announce:
              s.channelOpen && fresh && e.message.userId !== s.me
                ? `${e.message.name}: ${e.message.text}`
                : s.announce,
          });
          return;
        }
        case 'purged':
          set((s) => ({
            messages: s.messages.filter((m) => m.userId !== e.userId),
            blocks: s.blocks.filter((b) => b.userId !== e.userId),
          }));
          return;
        case 'invite':
          set({
            incoming: { inviteId: e.inviteId, from: e.from },
            announce: CITY_TEXT.invited(e.from.name),
          });
          return;
        case 'inviteClosed': {
          const s = get();
          if (s.outgoing?.inviteId === e.inviteId) {
            set({ outgoing: null });
            // AC-8.6 (V26-97 Q3): blocked by the invitee — the waiting line just goes, no message
            if (e.quiet) return;
            if (e.reason === 'declined') toast(CITY_TEXT.declined(s.outgoing.name), 'warn');
            else if (e.reason === 'expired') toast(CITY_TEXT.expired, 'warn');
            else toast(CITY_TEXT.cancelled, 'warn');
          }
          if (s.incoming?.inviteId === e.inviteId) {
            set({ incoming: null });
            if (e.reason === 'cancelled') toast(CITY_TEXT.cancelled, 'warn');
          }
          return;
        }
        case 'chatOpen':
          // AC-7.1, AC-7.12: the panel opens on the new "Trò chuyện với {Tên}" tab (never a second panel)
          set({
            chat: { id: e.chatId, with: e.with, lines: [], ended: false },
            chatOpen: true,
            chatUnread: 0,
            channelOpen: false,
            outgoing: null,
            incoming: null,
          });
          return;
        case 'chatMessage': {
          const s = get();
          if (!s.chat || s.chat.id !== e.chatId) return;
          const mine = e.from === s.me;
          const line: ChatLine = {
            key: `${e.at}-${s.chat.lines.length}`,
            from: e.from,
            name: mine ? CITY_TEXT.you : s.chat.with.name,
            text: e.text,
            at: e.at,
            mine,
          };
          set({
            chat: { ...s.chat, lines: [...s.chat.lines, line] },
            // AC-7.3: the bubble over the sender, only for the two
            bubbles: { ...s.bubbles, [e.from]: { text: e.text, until: Date.now() + BUBBLE_MS } },
            // AC-11.3: announced even while the panel is folded
            announce: mine ? s.announce : `${s.chat.with.name}: ${e.text}`,
            chatUnread: !mine && !s.chatOpen ? s.chatUnread + 1 : s.chatUnread,
          });
          return;
        }
        case 'chatClosed': {
          const s = get();
          // AC-7.11: the "{Tên} đã rời cuộc trò chuyện." line counts 1 on the folded button
          if (s.chat?.id === e.chatId && !s.chat.ended)
            set({
              chat: { ...s.chat, ended: true },
              chatUnread: s.chatOpen ? s.chatUnread : s.chatUnread + 1,
            });
          return;
        }
        case 'replaced':
          get().setStatus('replaced');
          return;
      }
    },

    async loadMe() {
      try {
        const me = await apiRequest<CityMe>('/city/me');
        set({ rules: me.rulesAccepted ? 'ok' : 'needed', blocks: me.blocks });
      } catch {
        // retried on the next connection
      }
    },

    async acceptRules() {
      const me = await post<CityMe>('/city/rules');
      set({ rules: me.rulesAccepted ? 'ok' : 'needed', blocks: me.blocks });
    },

    async loadChannel() {
      set({ channelStatus: 'loading' });
      try {
        const res = await apiRequest<{ messages: CityChannelMessage[]; now: string }>(
          '/city/channel',
        );
        set((s) => ({
          channelStatus: 'ok',
          // AC-9.3: missed messages merged by id, nothing twice
          messages: mergeMessages(
            s.messages.filter((m) => !s.blocks.some((b) => b.userId === m.userId)),
            res.messages,
          ),
          offset: new Date(res.now).getTime() - Date.now(),
        }));
        get().prune();
      } catch {
        set({ channelStatus: 'error' });
      }
    },

    setChannelOpen(open) {
      set((s) =>
        open
          ? { channelOpen: true, unread: 0, chatOpen: false }
          : { channelOpen: false, unread: s.unread },
      );
    },

    setChatOpen(open) {
      set((s) =>
        open
          ? { chatOpen: true, chatUnread: 0, channelOpen: false }
          : { chatOpen: false, chatUnread: s.chatUnread },
      );
    },

    async sendChannel(text) {
      const { cid } = get();
      if (!cid) return false;
      try {
        const res = await post<{ message: CityChannelMessage; filtered: boolean }>(
          '/city/channel',
          { cid, text },
        );
        set((s) => ({ messages: mergeMessages(s.messages, [res.message]), sendError: null }));
        if (res.filtered) toast(CITY_TEXT.filtered, 'warn');
        return true;
      } catch (err) {
        set({ sendError: sendFailure(err, 'channel') });
        return false;
      }
    },

    async invite(id, name) {
      const { cid } = get();
      if (!cid) return;
      try {
        const res = await post<{ inviteId: string }>('/city/invites', { cid, to: id });
        set({
          outgoing: { inviteId: res.inviteId, to: id, name },
          card: null,
          profile: null,
          listOpen: false,
        });
      } catch (err) {
        toast(refusal(err, name), 'warn');
      }
    },

    async accept() {
      const { cid, incoming } = get();
      if (!cid || !incoming) return;
      try {
        await post(`/city/invites/${incoming.inviteId}/accept`, { cid });
      } catch (err) {
        set({ incoming: null });
        toast(
          err instanceof ApiError && err.code === CITY_ERROR_CODES.LEFT
            ? CITY_TEXT.cancelled
            : CITY_TEXT.expired,
          'warn',
        );
      }
    },

    async decline() {
      const { cid, incoming } = get();
      set({ incoming: null });
      if (cid && incoming)
        await post(`/city/invites/${incoming.inviteId}/decline`, { cid }).catch(() => undefined);
    },

    async cancelInvite() {
      const { cid, outgoing } = get();
      set({ outgoing: null });
      if (cid && outgoing)
        await post(`/city/invites/${outgoing.inviteId}/cancel`, { cid }).catch(() => undefined);
    },

    async sendChat(text) {
      const { cid } = get();
      if (!cid) return false;
      try {
        await post('/city/chat/messages', { cid, text });
        set({ sendError: null });
        return true;
      } catch (err) {
        set({ sendError: sendFailure(err, 'chat') });
        return false;
      }
    },

    async endChat() {
      const { cid } = get();
      // AC-7.6 (V26-51): the private tab goes; an open panel stays open on "Kênh chung"
      set((s) => ({
        chat: null,
        chatOpen: false,
        chatUnread: 0,
        ...(s.chatOpen ? { channelOpen: true, unread: 0 } : {}),
      }));
      if (cid) await post('/city/chat/end', { cid }).catch(() => undefined);
    },

    closeChat() {
      set((s) => ({
        chat: null,
        chatOpen: false,
        chatUnread: 0,
        ...(s.chatOpen ? { channelOpen: true, unread: 0 } : {}),
      }));
    },

    async block(id, name) {
      try {
        const me = await post<CityMe>('/city/blocks', { userId: id });
        set((s) => ({
          blocks: me.blocks,
          // AC-8.4: their messages leave "Kênh chung" at once
          messages: s.messages.filter((m) => m.userId !== id),
          card: null,
          profile: null,
          chat: s.chat?.with.id === id ? null : s.chat,
          chatOpen: s.chat?.with.id === id ? false : s.chatOpen,
          chatUnread: s.chat?.with.id === id ? 0 : s.chatUnread,
          // AC-8.6 as AC-7.6: blocking the partner while its tab is shown leaves the panel on "Kênh chung"
          ...(s.chat?.with.id === id && s.chatOpen ? { channelOpen: true, unread: 0 } : {}),
          incoming: s.incoming?.from.id === id ? null : s.incoming,
          outgoing: s.outgoing?.to === id ? null : s.outgoing,
        }));
        toast(CITY_TEXT.blocked(name), 'success');
      } catch {
        toast(CITY_TEXT.sendFailed, 'error');
      }
    },

    async unblock(id, name) {
      try {
        const me = await apiRequest<CityMe>(`/city/blocks/${id}`, { method: 'DELETE' });
        set({ blocks: me.blocks });
        toast(CITY_TEXT.unblocked(name), 'success');
        // AC-8.8: their messages of the last 24 h come back
        await get().loadChannel();
      } catch {
        toast(CITY_TEXT.sendFailed, 'error');
      }
    },

    setCard(id) {
      set(id ? { card: id, profile: null } : { card: null });
    },

    async openProfile(id) {
      set({ profile: { id, status: 'loading', data: null }, card: null });
      await get().loadProfile();
    },

    async loadProfile() {
      const open = get().profile;
      if (!open) return;
      const { id } = open;
      set({ profile: { ...open, status: 'loading' } });
      let next: ProfileCard;
      try {
        const data = cityPlayerProfileSchema.parse(
          await apiRequest<unknown>(`/city/players/${encodeURIComponent(id)}/profile`),
        );
        next = { id, status: 'ok', data };
      } catch {
        next = { id, status: 'error', data: null };
      }
      // the card may have been closed or another one opened meanwhile
      if (get().profile?.id === id) set({ profile: next });
    },

    closeProfile() {
      set({ profile: null });
    },
    setListOpen(open) {
      set({ listOpen: open });
    },
    setBlockedOpen(open) {
      set({ blockedOpen: open });
    },
    clearSendError() {
      set({ sendError: null });
    },

    /** AC-4.8: nothing older than 24 h by the server clock; bubbles past their 5 s. */
    prune() {
      const s = get();
      const serverNow = Date.now() + s.offset;
      const messages = s.messages.filter((m) => serverNow - new Date(m.at).getTime() < DAY_MS);
      const bubbles = Object.fromEntries(
        Object.entries(s.bubbles).filter(([, b]) => b.until > Date.now()),
      );
      if (
        messages.length !== s.messages.length ||
        Object.keys(bubbles).length !== Object.keys(s.bubbles).length
      )
        set({ messages, bubbles });
    },
  };
});
