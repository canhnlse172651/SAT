/** Screen paths of module 003 and the HV screens it links to (app/screens.ts). */
export const classesPath = '/gv/lop-hoc';
export const newClassPath = `${classesPath}/tao-moi`;
export type ClassTab = 'tong-quan' | 'hoc-vien' | 'noi-dung' | 'tien-do' | 'xep-hang';
export const classPath = (id: string, tab?: ClassTab) =>
  `${classesPath}/${id}${tab && tab !== 'tong-quan' ? `?tab=${tab}` : ''}`;

export const myClassesPath = '/hv';
export const myClassPath = (id: string) => `/hv/lop/${id}`;
export const myLessonPath = (classId: string, lessonId: string) =>
  `${myClassPath(classId)}/bai/${lessonId}`;
/** S11 on its Bài tập tab at the page holding `setId` (003 AC-19.11): "Về trang bài" of S05 / S06. */
export const setListPath = (classId: string, lessonId: string, setId: string) =>
  `${myLessonPath(classId, lessonId)}?${new URLSearchParams({ tab: 'bai-tap', bo: setId }).toString()}`;
/** S03 (004), S05 / S06 (005), S07 (006), S09 (008), S10 / S12 (011). */
export const stepPath = (classId: string, stepId: string) =>
  `${myClassPath(classId)}/buoc/${stepId}`;
export const setPath = (classId: string, setId: string) =>
  `${myClassPath(classId)}/bai-tap/${setId}`;
export const setResultPath = (classId: string, setId: string) =>
  `${setPath(classId, setId)}/ket-qua`;
/** T14 (005) of one submission. */
export const submissionPath = (classId: string, studentId: string, setId: string) =>
  `/gv/bai-nop?${new URLSearchParams({ lop: classId, hv: studentId, bo: setId }).toString()}`;
export const examsPath = '/hv/bai-thi';
export const rankingPath = '/hv/xep-hang';
/** S09 with the class chosen (008 AC-8.3). */
export const classRankingPath = (classId: string) => `${rankingPath}?lop=${classId}`;
export const myProfilePath = '/hv/ho-so';
export const studentProfilePath = (studentId: string) => `/hv/hoc-vien/${studentId}`;

/**
 * Rewrites the address of the current history entry without a navigation (the router is not told and nothing re-renders).
 * Going back to this entry later opens that address: S03 at the step in view (004 AC-14.14), S11 at the page of the set
 * just opened (003 AC-19.11).
 */
export const replaceAddress = (path: string) =>
  window.history.replaceState(window.history.state, '', path);
