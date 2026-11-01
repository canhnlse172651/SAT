import { type MyProfile, myProfileSchema } from '@sat/shared';
import { create } from 'zustand';
import { apiRequest } from '../../lib/api-client';

type Status = 'idle' | 'loading' | 'ok' | 'error';

interface ProfileState {
  status: Status;
  profile: MyProfile | null;
  /** S10 (REQ-1 … REQ-4, REQ-15): loads or reloads the HV's own profile. */
  load: () => Promise<void>;
}

/** 011 S10 "Hồ sơ của tôi". */
export const useProfileStore = create<ProfileState>()((set) => ({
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
}));
