import { type MyProfile, type PhotoKind, myProfileSchema } from '@sat/shared';
import { create } from 'zustand';
import { apiRequest, uploadRequest } from '../../lib/api-client';

type Status = 'idle' | 'loading' | 'ok' | 'error';

interface ProfileState {
  status: Status;
  profile: MyProfile | null;
  /** S10 (REQ-1 … REQ-4, REQ-15): loads or reloads the HV's own profile. */
  load: () => Promise<void>;
  /** AC-5.3, AC-5.5: uploads a cropped photo; rejects with `ApiError` (0 = network / aborted). */
  uploadPhoto: (
    kind: PhotoKind,
    blob: Blob,
    opts: { onProgress: (pct: number) => void; signal: AbortSignal },
  ) => Promise<void>;
  /** AC-7.1 */
  removePhoto: (kind: PhotoKind) => Promise<void>;
}

/** 011 S10 "Hồ sơ của tôi". */
export const useProfileStore = create<ProfileState>()((set, get) => ({
  status: 'idle',
  profile: null,
  load: async () => {
    set({ status: 'loading' });
    try {
      const profile = myProfileSchema.parse(await apiRequest<unknown>('/me/profile'));
      set({ status: 'ok', profile });
    } catch {
      set({ status: 'error' });
    }
  },
  uploadPhoto: async (kind, blob, opts) => {
    await uploadRequest<unknown>(`/me/profile/photos/${kind}`, blob, {
      signal: opts.signal,
      onProgress: (loaded, total) =>
        opts.onProgress(total ? Math.round((loaded / total) * 100) : 0),
    });
    await get().load();
  },
  removePhoto: async (kind) => {
    await apiRequest<unknown>(`/me/profile/photos/${kind}`, { method: 'DELETE' });
    await get().load();
  },
}));
