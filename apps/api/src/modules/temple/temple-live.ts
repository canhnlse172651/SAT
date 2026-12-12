import {
  Injectable,
  Logger,
  type MessageEvent,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import type { Observable } from 'rxjs';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { StudentDirectory } from '../accounts/student-directory.js';
import { FiguresReader } from '../profile/figures.module.js';
import { TempleHub } from './temple-hub.js';

/** How often the accounts of the HVs in a temple are re-checked (lock / delete — AC-11.4: ≤ 10 s). */
const ACCOUNT_CHECK_MS = 3000;

/** 024 REQ-11: joins an HV to the live hall with their name and worn figure, and evicts locked / deleted accounts. */
@Injectable()
export class TempleLive implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger('temple');
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly hub: TempleHub,
    private readonly students: StudentDirectory,
    private readonly figures: FiguresReader,
  ) {}

  onModuleInit(): void {
    this.timer = setInterval(() => void this.checkAccounts(), ACCOUNT_CHECK_MS);
    this.timer.unref();
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  private async checkAccounts(): Promise<void> {
    for (const [ws, ids] of this.hub.people()) {
      try {
        const found = await this.students.byIds(ws, ids);
        const ok = new Set(found.filter((s) => s.status !== 'locked').map((s) => s.id));
        for (const id of ids) {
          if (ok.has(id)) continue;
          this.hub.evict(ws, id, found.some((s) => s.id === id) ? 'locked' : 'deleted');
        }
      } catch (err) {
        this.log.warn({ action: 'temple.accounts', result: 'error', reason: (err as Error).name });
      }
    }
  }

  async stream(p: AuthPrincipal, tab: string): Promise<Observable<MessageEvent>> {
    const [me] = await this.students.byIds(p.workspaceId, [p.userId]);
    if (!me) throw notFound();
    const codes = await this.figures.codes(p.workspaceId, [p.userId]);
    return this.hub.join(
      {
        workspaceId: p.workspaceId,
        userId: p.userId,
        name: me.displayName,
        figure: codes.get(p.userId) ?? null,
      },
      tab,
    );
  }
}
