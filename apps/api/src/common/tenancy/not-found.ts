import { AppError, NOT_FOUND_MESSAGE } from '../../errors.js';

export { NOT_FOUND_MESSAGE };

/** The one answer for missing, other-workspace and wrong-role targets (ADR-0006). */
export const notFound = (): AppError => new AppError(404, 'NOT_FOUND', NOT_FOUND_MESSAGE);

/** Returns `doc` or throws the uniform 404. */
export function orNotFound<T>(doc: T | null | undefined): T {
  if (doc === null || doc === undefined) throw notFound();
  return doc;
}
