import {
  MISSION_ERROR_CODES,
  MISSION_TEXT,
  type MissionEventRequest,
  type MissionSlot,
  type MissionsToday,
  luckyDayLabel,
  missionClaimResponseSchema,
  missionDef,
  missionsTodaySchema,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useGameStore } from '../game/game-store';

/** A mission completed this long before the server's "now" is still news for the notice (AC-12.1). */
const NOTICE_WINDOW_MS = 30_000;
/** AC-12.3. */
export const NOTICE_MS = 6000;
const NOTICED_KEY = 'sat.missions.noticed';

type Status = 'idle' | 'loading' | 'ok' | 'error';

interface MissionsState {
  status: Status;
  today: MissionsToday | null;
  /** Server time − device time (ms), from the last answer: countdowns ignore the device clock (AC-6.4, NFR-4). */
  offset: number;
  /** The panel "Nhiệm vụ hằng ngày" is open (S26). */
  open: boolean;
  /** The result line of the latest claim / day change inside the panel or box. */
  line: { text: string; kind: 'ok' | 'error' } | null;
  claiming: MissionSlot | null;
  /** The completion notice (REQ-12), shown by `MissionNotice` on the activity screens. */
  notice: { key: number; text: string } | null;
  /** Polite announcements for screen readers (AC-15.3). */
  announce: string;
  load: (opts?: { quiet?: boolean }) => Promise<void>;
  /** After an activity: re-read and show the notice of a mission just completed on this device (AC-12.1, AC-12.5). */
  check: () => Promise<void>;
  /** A place reached / a Store item chosen (§7 #1 – #3). */
  report: (event: MissionEventRequest) => Promise<void>;
  claim: (slot: MissionSlot) => Promise<void>;
  setOpen: (open: boolean) => void;
  seen: (what: 'box' | 'panel') => void;
  dismissNotice: () => void;
  /** 00:00 VN passed with the panel or box open (AC-10.4). */
  dayChanged: () => Promise<void>;
}

const readNoticed = (day: string): string[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(NOTICED_KEY) ?? 'null') as {
      day?: string;
      ids?: string[];
    } | null;
    return raw?.day === day && Array.isArray(raw.ids) ? raw.ids : [];
  } catch {
    return [];
  }
};
const writeNoticed = (day: string, ids: string[]) => {
  try {
    localStorage.setItem(NOTICED_KEY, JSON.stringify({ day, ids }));
  } catch {
    /* private mode: a notice may repeat on this device */
  }
};

const fetchToday = async (): Promise<MissionsToday> =>
  missionsTodaySchema.parse(
    await apiRequest<unknown>('/missions/today', { handleUnauthorized: false }),
  );

/** The S26 corner and every screen showing a balance read it from the game store (AC-11.4). */
const setBalance = (balance: number) =>
  useGameStore.setState((s) =>
    s.home ? { home: { ...s.home, wallet: { ...s.home.wallet, balance } } } : {},
  );

let noticeTimer: number | null = null;
let noticeKey = 0;

/** 023 Nhiệm vụ hằng ngày (web): today's missions, the panel, claims and the completion notice. */
export const useMissionsStore = create<MissionsState>()((set, get) => {
  const take = (today: MissionsToday) =>
    set({ today, status: 'ok', offset: Date.parse(today.now) - Date.now() });

  const showNotice = (text: string) => {
    if (noticeTimer !== null) window.clearTimeout(noticeTimer);
    noticeKey += 1;
    set({ notice: { key: noticeKey, text } });
    noticeTimer = window.setTimeout(() => {
      noticeTimer = null;
      set({ notice: null });
    }, NOTICE_MS);
  };

  return {
    status: 'idle',
    today: null,
    offset: 0,
    open: false,
    line: null,
    claiming: null,
    notice: null,
    announce: '',

    load: async (opts) => {
      if (!opts?.quiet) set({ status: 'loading' });
      try {
        take(await fetchToday());
      } catch {
        if (!opts?.quiet || get().today === null) set({ status: 'error' });
      }
    },

    check: async () => {
      const before = get().today;
      let today: MissionsToday;
      try {
        today = await fetchToday();
      } catch {
        return;
      }
      take(today);
      const now = Date.parse(today.now);
      const noticed = readNoticed(today.day);
      const fresh = today.missions.filter(
        (m) =>
          m.state !== 'doing' &&
          m.completedAt !== null &&
          now - Date.parse(m.completedAt) <= NOTICE_WINDOW_MS &&
          !noticed.includes(m.id),
      );
      if (fresh.length === 0) {
        if (before && JSON.stringify(before.missions) !== JSON.stringify(today.missions))
          set({ announce: progressLine(today) });
        return;
      }
      writeNoticed(today.day, [...noticed, ...fresh.map((m) => m.id)]);
      // AC-12.4: with the panel open the row changes instead
      if (get().open) {
        set({ announce: progressLine(today) });
        return;
      }
      const last = fresh[fresh.length - 1]!;
      const name = missionDef(last.id)?.name ?? '';
      const all = today.missions.every((m) => m.state !== 'doing');
      showNotice(all ? MISSION_TEXT.noticeAll(name) : MISSION_TEXT.notice(name, last.xu));
    },

    report: async (event) => {
      try {
        await apiRequest<unknown>('/missions/events', {
          method: 'POST',
          body: JSON.stringify(event),
          handleUnauthorized: false,
        });
      } catch {
        return;
      }
      await get().check();
    },

    claim: async (slot) => {
      const today = get().today;
      if (!today || get().claiming) return;
      set({ claiming: slot, line: null });
      try {
        const res = missionClaimResponseSchema.parse(
          await apiRequest<unknown>('/missions/claims', {
            method: 'POST',
            body: JSON.stringify({ day: today.day, slot }),
          }),
        );
        take(res.today);
        setBalance(res.balance);
        const text =
          res.result === 'claimed' ? MISSION_TEXT.credited(res.amount) : MISSION_TEXT.already;
        set({ line: { text, kind: 'ok' }, announce: text });
      } catch (err) {
        if (err instanceof ApiError && err.code === MISSION_ERROR_CODES.dayOver) {
          const details = err.details as { day?: string; today?: unknown } | undefined;
          const parsed = missionsTodaySchema.safeParse(details?.today);
          if (parsed.success) take(parsed.data);
          else void get().load({ quiet: true });
          const text = MISSION_TEXT.dayOver(luckyDayLabel(details?.day ?? today.day));
          set({ line: { text, kind: 'error' }, announce: text });
        } else {
          // AC-10.3: show what the system has recorded
          set({
            line: { text: MISSION_TEXT.claimFailed, kind: 'error' },
            announce: MISSION_TEXT.claimFailed,
          });
          void get().load({ quiet: true });
          void useGameStore.getState().load();
        }
      } finally {
        set({ claiming: null });
      }
    },

    setOpen: (open) => {
      set({ open, ...(open ? {} : { line: null }) });
      if (!open) return;
      get().seen('panel');
      // AC-6.3: changes made on another device show at the next opening of the panel
      void get().load({ quiet: true });
    },

    seen: (what) => {
      const today = get().today;
      if (!today) return;
      set({
        today: {
          ...today,
          boxSeen: true,
          panelSeen: what === 'panel' ? true : today.panelSeen,
        },
      });
      void apiRequest<unknown>('/missions/seen', {
        method: 'POST',
        body: JSON.stringify({ what, day: today.day }),
        handleUnauthorized: false,
      }).catch(() => undefined);
    },

    dismissNotice: () => {
      if (noticeTimer !== null) window.clearTimeout(noticeTimer);
      noticeTimer = null;
      set({ notice: null });
    },

    dayChanged: async () => {
      const day = get().today?.day;
      await get().load({ quiet: true });
      const next = get().today;
      if (next && next.day !== day)
        set({
          line: { text: MISSION_TEXT.newDay, kind: 'ok' },
          announce: MISSION_TEXT.newDay,
        });
    },
  };
});

/** One line for screen readers when rows change while the panel is open (AC-15.3). */
function progressLine(today: MissionsToday): string {
  return today.missions
    .map((m) => `${missionDef(m.id)?.name ?? ''} ${m.progress}/${m.target}`)
    .join('; ');
}

/** The mission rewards as rows of the panel / box, in tier order. */
export const missionRows = (today: MissionsToday) =>
  today.missions.map((m) => ({ ...m, def: missionDef(m.id)! }));
