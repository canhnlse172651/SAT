import type { ComponentType } from 'react';
import { useSessionStore } from '../features/session/session-store';
import { reloadedForChunkThisSession, sharedImport } from '../lib/load-with-retry';
import { prefetchOnce, type PrefetchOptions } from '../lib/prefetch';

/**
 * V26-99 P1-6: the 3D scene chunk (with `three`) of a Giải trí screen. Its page imports it only after mounting and
 * rendering; the route starts it as soon as the page's own (small) chunk has arrived — before React renders the page —
 * so it no longer waits for the mount, and it does not take bandwidth from the page chunk the first paint needs.
 */
const SCENES = {
  S23: ['runner-scene', () => import('../features/game/runner-scene')],
  S24: ['booth-scene', () => import('../features/store/booth-scene')],
  S25: ['studio-scene', () => import('../features/quiz/studio-scene')],
  S26: ['city-scene', () => import('../features/village/city-scene')],
  S31: ['story-scene', () => import('../features/conversation/story-scene')],
  S32: ['temple-scene', () => import('../features/temple/temple-scene')],
} as const;

function withScene<T>(scene: keyof typeof SCENES, page: () => Promise<T>): () => Promise<T> {
  return async () => {
    const loaded = await page();
    // only for an HV: a GV opening an HV address gets A05 and never needs 3D. The page awaits the same shared load (same
    // attempts, no extra requests); after a chunk reload in this tab the network is unreliable, so only the page loads it.
    if (useSessionStore.getState().user?.role === 'HV' && !reloadedForChunkThisSession()) {
      const [key, load] = SCENES[scene];
      sharedImport<unknown>(key, load).catch(() => undefined);
    }
    return loaded;
  };
}

/** Built screens, by id; each loads its feature page lazily (the rest show PlaceholderPage). */
export const SCREEN_PAGES: Record<string, () => Promise<ComponentType>> = {
  A01: async () => (await import('../features/auth/LoginPage')).LoginPage,
  A02: async () => (await import('../features/auth/RegisterPage')).RegisterPage,
  A03: async () => (await import('../features/auth/ForgotPasswordPage')).ForgotPasswordPage,
  T02: async () => (await import('../features/classes/ClassesPage')).ClassesPage,
  T03: async () => (await import('../features/classes/CreateClassPage')).CreateClassPage,
  T04: async () => (await import('../features/classes/ClassPage')).ClassPage,
  T05: async () => (await import('../features/curriculum/CurriculaPage')).CurriculaPage,
  T06: async () => (await import('../features/curriculum/CurriculumPage')).CurriculumPage,
  // T07 and T09 are the two tabs of one editor (002 AC-7.12); 004 / 005 fill the tabs.
  T07: async () => (await import('../features/curriculum/ManualEditorPage')).LessonTabPage,
  T09: async () => (await import('../features/curriculum/ManualEditorPage')).ExerciseTabPage,
  // T08 (004) is the deck dialog over T07's Bài học tab; its own path opens that tab.
  T08: async () => (await import('../features/curriculum/ManualEditorPage')).LessonTabPage,
  T10: async () => (await import('../features/exams/ExamsPage')).ExamsPage,
  T14: async () => (await import('../features/exercises/SubmissionPage')).SubmissionPage,
  T16: async () => (await import('../features/exams/ExamResultsPage')).ExamResultsPage,
  T22: async () => (await import('../features/exams/ExamEditorPage')).ExamEditorPage,
  T18: async () => (await import('../features/curriculum/LessonPage')).LessonPage,
  T21: async () => (await import('../features/curriculum/PreviewPage')).PreviewPage,
  T11: async () => (await import('../features/students/StudentsPage')).StudentsPage,
  T17: async () => (await import('../features/account/AccountPage')).AccountPage,
  T28: async () => (await import('../features/store/PricesPage')).PricesPage,
  T29: async () => (await import('../features/temple/PrayersPage')).PrayersPage,
  S01: async () => (await import('../features/classes/MyClassesPage')).MyClassesPage,
  // 019 AC-3.2: S22 is replaced by the S26 map; its path (old links, "Về Trò chơi") lands on S26
  S22: async () => (await import('../features/village/GamesRedirect')).GamesRedirect,
  S23: withScene('S23', async () => (await import('../features/game/RunPage')).RunPage),
  S24: withScene('S24', async () => (await import('../features/store/StorePage')).StorePage),
  S25: withScene('S25', async () => (await import('../features/quiz/QuizPage')).QuizPage),
  S26: withScene('S26', async () => (await import('../features/village/VillagePage')).VillagePage),
  S27: async () => (await import('../features/village/LobbyPage')).LobbyPage,
  S28: async () => (await import('../features/lucky/LuckyPage')).LuckyPage,
  S32: withScene('S32', async () => (await import('../features/temple/TemplePage')).TemplePage),
  // 022 V26-63: every topic is a 3D story — S29 shows its S31, S30 links forward there (the old pages are gone)
  S29: async () => (await import('../features/conversation/TopicRoutes')).TopicStoryPage,
  S30: async () => (await import('../features/conversation/TopicRoutes')).SituationRedirect,
  S31: withScene(
    'S31',
    async () => (await import('../features/conversation/StoryPage')).RestaurantPage,
  ),
  S02: async () => (await import('../features/classes/ClassHomePage')).ClassHomePage,
  S11: async () => (await import('../features/classes/LessonUnitPage')).LessonUnitPage,
  S03: async () => (await import('../features/steps/StepViewPage')).StepViewPage,
  S04: async () => (await import('../features/steps/FlashcardsPage')).FlashcardsPage,
  S05: async () => (await import('../features/exercises/ExercisePage')).ExercisePage,
  S06: async () => (await import('../features/exercises/ReviewPage')).ReviewPage,
  S07: async () => (await import('../features/exams/MyExamsPage')).MyExamsPage,
  S08: async () => (await import('../features/exams/ExamTakePage')).ExamTakePage,
  S09: async () => (await import('../features/scoring/RankingPage')).RankingPage,
  S10: async () => (await import('../features/profile/ProfilePage')).ProfilePage,
  S12: async () => (await import('../features/profile/StudentProfilePage')).StudentProfilePage,
};

/**
 * V26-99 P1-6: fetches the S26 map (page, 3D scene, `three`) ahead — from the HV shell when the HV is idle on S13 or
 * points at / touches / focuses the "Giải trí" tab. Never at start-up (025 AC-6.6) and never on a slow connection.
 */
export function prefetchGiaiTri(options: Omit<PrefetchOptions, 'navigator'> = {}): void {
  const s26 = SCREEN_PAGES['S26'];
  if (s26) prefetchOnce('S26', s26, options);
}

/**
 * Perf plan 5: the HV's chibi is walking to the door of a place on S26 — its screen (page chunk and, through the route
 * loader above, its 3D scene) is fetched now, so it opens on arrival without waiting for the network. Same rules as
 * `prefetchOnce` (once per page, never on a data-saver or 2g connection, failures ignored).
 */
export function prefetchScreen(
  id: string,
  options: {
    pages?: Record<string, (() => Promise<unknown>) | undefined>;
    navigator?: Navigator;
  } = {},
): void {
  const load = (options.pages ?? SCREEN_PAGES)[id];
  if (load) prefetchOnce(`screen:${id}`, load, { now: true, navigator: options.navigator });
}
