import { type StudentProfile, studentProfileSchema } from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';

type Status = 'idle' | 'loading' | 'ok' | 'notFound' | 'error';

interface StudentProfileState {
  status: Status;
  profile: StudentProfile | null;
  /** S12 of `id` (REQ-8); `notFound` for every refusal (AC-10.3). */
  load: (id: string) => Promise<void>;
}

/** 011 S12 "Hồ sơ học viên". */
export const useStudentProfileStore = create<StudentProfileState>()((set) => ({
  status: 'idle',
  profile: null,
  load: async (id) => {
    set({ status: 'loading', profile: null });
    try {
      const profile = studentProfileSchema.parse(
        await apiRequest<unknown>(`/students/${encodeURIComponent(id)}/profile`),
      );
      set({ status: 'ok', profile });
    } catch (err) {
      set({ status: err instanceof ApiError && err.status === 404 ? 'notFound' : 'error' });
    }
  },
}));
