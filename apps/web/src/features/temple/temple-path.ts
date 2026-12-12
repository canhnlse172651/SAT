import { SCREENS } from '../../app/screens';

/** S32 "Chùa" (024), opened from building #17 of S26. */
export const TEMPLE_PATH = SCREENS.find((s) => s.id === 'S32')?.path ?? '/giai-tri/chua';
