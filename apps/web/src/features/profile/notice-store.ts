import { z } from 'zod';
import { create } from 'zustand';
import { apiRequest } from '../../lib/api-client';

const noticeSchema = z.object({
  removedNotice: z.object({ avatar: z.boolean(), cover: z.boolean() }).nullable(),
});

type Status = 'idle' | 'loading' | 'ok' | 'error';

interface NoticeState {
  status: Status;
  /** What the GV removed and the HV has not acknowledged (011 AC-13.2); null = nothing. */
  removed: { avatar: boolean; cover: boolean } | null;
  load: () => Promise<void>;
  /** "Đã hiểu" */
  acknowledge: () => Promise<void>;
}

/** The photo removal notice behind the dot on "Tài khoản" and the banner on S10. */
export const useNoticeStore = create<NoticeState>()((set) => ({
  status: 'idle',
  removed: null,
  load: async () => {
    set({ status: 'loading' });
    try {
      const r = noticeSchema.parse(await apiRequest<unknown>('/me/profile/notice'));
      set({ status: 'ok', removed: r.removedNotice });
    } catch {
      // The dot is a hint: without it the HV still sees the banner on S10.
      set({ status: 'error' });
    }
  },
  acknowledge: async () => {
    await apiRequest<unknown>('/me/profile/notice/ack', { method: 'POST' });
    set({ status: 'ok', removed: null });
  },
}));
