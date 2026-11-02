/** 011 provides, 017 consumes (contracts/ports.ts §5). Declared here so 011's conversion task needs no other 017 code. */
export interface FigureConversionApi {
  /** Idempotent: grant a legacy figure's purchasable items as conversion gifts; nothing for a converted or default figure. */
  ensureConverted(workspaceId: string, userId: string): Promise<void>;
}

export const FIGURE_CONVERSION = Symbol('FIGURE_CONVERSION');
