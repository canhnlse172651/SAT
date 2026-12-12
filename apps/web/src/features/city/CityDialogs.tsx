import { CITY_PROFILE_TEXT, CITY_RULES, CITY_TEXT } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Button, Dialog } from '../../components';
import { useCityStore, type OtherPlayer } from './city-store';

/** What the HV may do with another HV right now (AC-3.1, AC-6.1, AC-6.7, AC-8.4, AC-11.4). */
export interface PlayerActions {
  canChat: (p: OtherPlayer) => boolean;
  /** AC-8.4: the HV blocked this one — no "Trò chuyện" for them at all. */
  blocked: (id: string) => boolean;
  near: (id: string) => boolean;
  onChat: (p: OtherPlayer) => void;
  onGo: (p: OtherPlayer) => void;
  onBlock: (id: string, name: string) => void;
  /** V26-106 (AC-16.7): the "Hồ sơ" card — the keyboard way to what a tap on a near HV opens. */
  onProfile: (p: OtherPlayer) => void;
}

function Actions({ p, a }: { p: OtherPlayer; a: PlayerActions }) {
  const near = a.near(p.id);
  return (
    <div className="city-actions">
      {p.busy ? (
        <span className="city-chip city-chip--busy">{CITY_TEXT.busy}</span>
      ) : (
        !a.blocked(p.id) && (
          <Button size="sm" disabled={!a.canChat(p)} onClick={() => a.onChat(p)}>
            {CITY_TEXT.chat}
          </Button>
        )
      )}
      {near && (
        <Button size="sm" variant="outline" onClick={() => a.onProfile(p)}>
          {CITY_PROFILE_TEXT.open}
        </Button>
      )}
      {!near && (
        <Button size="sm" variant="outline" onClick={() => a.onGo(p)}>
          {CITY_TEXT.goTo}
        </Button>
      )}
      <Button size="sm" variant="ghost" onClick={() => a.onBlock(p.id, p.name)}>
        {CITY_TEXT.block}
      </Button>
    </div>
  );
}

/**
 * AC-3.1: the card of another HV (a tap on them or their name) — since V26-106 only while they are farther than 3 map
 * metres; near, the tap opens their "Hồ sơ" (`PlayerProfile`, AC-16.1).
 */
export function PlayerCard({ actions }: { actions: PlayerActions }) {
  const id = useCityStore((s) => s.card);
  const player = useCityStore((s) => (s.card ? s.players[s.card] : undefined));
  const setCard = useCityStore((s) => s.setCard);
  if (!id || !player) return null;
  return (
    <Dialog
      open
      title={player.name}
      size="sm"
      onClose={() => setCard(null)}
      className="city-card"
      footer={
        <Button variant="ghost" onClick={() => setCard(null)}>
          {CITY_TEXT.close}
        </Button>
      }
    >
      <div className="city-card__body" data-player={player.id}>
        {actions.near(player.id) && <span className="city-chip">{CITY_TEXT.near}</span>}
        <Actions p={player} a={actions} />
      </div>
    </Dialog>
  );
}

/** AC-3.2, AC-3.3: "Người chơi online" — near first, then A → Z. */
export function PlayersSheet({
  actions,
  order,
}: {
  actions: PlayerActions;
  order: (list: OtherPlayer[]) => OtherPlayer[];
}) {
  const open = useCityStore((s) => s.listOpen);
  const players = useCityStore((s) => s.players);
  const setOpen = useCityStore((s) => s.setListOpen);
  const list = order(Object.values(players));
  return (
    <Dialog
      open={open}
      // 023 AC-7.3: the map's "Nhiệm vụ" button stays reachable by Tab while the list is open (QA TC-040)
      modal={false}
      title={CITY_TEXT.playersTitle}
      onClose={() => setOpen(false)}
      className="city-players"
      footer={
        <Button variant="ghost" onClick={() => setOpen(false)}>
          {CITY_TEXT.close}
        </Button>
      }
    >
      {list.length === 0 ? (
        <p className="city-empty">{CITY_TEXT.nobody}</p>
      ) : (
        <ul className="city-list">
          {list.map((p) => (
            <li key={p.id} className="city-list__row" data-player={p.id}>
              <span className="city-list__name">{p.name}</span>
              {actions.near(p.id) && <span className="city-chip">{CITY_TEXT.near}</span>}
              <Actions p={p} a={actions} />
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}

/** AC-8.7, AC-8.8: "Danh sách chặn". */
export function BlockedSheet() {
  const open = useCityStore((s) => s.blockedOpen);
  const blocks = useCityStore((s) => s.blocks);
  const setOpen = useCityStore((s) => s.setBlockedOpen);
  const unblock = useCityStore((s) => s.unblock);
  return (
    <Dialog
      className="city-blocked"
      open={open}
      title={CITY_TEXT.blockedList}
      onClose={() => setOpen(false)}
      footer={
        <Button variant="ghost" onClick={() => setOpen(false)}>
          {CITY_TEXT.close}
        </Button>
      }
    >
      {blocks.length === 0 ? (
        <p className="city-empty">{CITY_TEXT.noBlocks}</p>
      ) : (
        <ul className="city-list">
          {blocks.map((b) => (
            <li key={b.userId} className="city-list__row" data-blocked={b.userId}>
              <span className="city-list__name">{b.name}</span>
              <Button size="sm" variant="outline" onClick={() => void unblock(b.userId, b.name)}>
                {CITY_TEXT.unblock}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}

/** AC-6.2, AC-11.2: the invitation received — focus on "Đồng ý", back where it was when it closes. */
export function InviteDialog() {
  const incoming = useCityStore((s) => s.incoming);
  const accept = useCityStore((s) => s.accept);
  const decline = useCityStore((s) => s.decline);
  const before = useRef<HTMLElement | null>(null);
  const open = incoming !== null;

  useEffect(() => {
    if (!open) return;
    before.current = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(
      () => document.querySelector<HTMLButtonElement>('[data-invite-accept]')?.focus(),
      30,
    );
    return () => {
      window.clearTimeout(timer);
      const el = before.current;
      window.setTimeout(() => {
        if (el?.isConnected) el.focus();
      }, 30);
    };
  }, [open]);

  if (!incoming) return null;
  return (
    <Dialog
      open
      role="alertdialog"
      title={CITY_TEXT.invited(incoming.from.name)}
      size="sm"
      className="city-invite"
      closeButton={false}
      closeOnScrim={false}
      onClose={() => void decline()}
      footer={
        <>
          <Button variant="ghost" onClick={() => void decline()}>
            {CITY_TEXT.decline}
          </Button>
          <Button data-invite-accept="" onClick={() => void accept()}>
            {CITY_TEXT.accept}
          </Button>
        </>
      }
    />
  );
}

/** AC-6.2: the inviter's waiting line with "Hủy lời mời". */
export function WaitingLine() {
  const outgoing = useCityStore((s) => s.outgoing);
  const cancel = useCityStore((s) => s.cancelInvite);
  if (!outgoing) return null;
  return (
    <div className="city-float city-float--waiting" role="status">
      <span>{CITY_TEXT.waiting(outgoing.name)}</span>
      <Button size="sm" variant="outline" onClick={() => void cancel()}>
        {CITY_TEXT.cancelInvite}
      </Button>
    </div>
  );
}

/** AC-8.1: "Quy tắc trò chuyện" — non-modal, so "Quay lại" stays usable (§8). */
export function RulesNotice() {
  const rules = useCityStore((s) => s.rules);
  const accept = useCityStore((s) => s.acceptRules);
  const needed = rules === 'needed';
  useEffect(() => {
    if (needed)
      window.setTimeout(
        () => document.querySelector<HTMLButtonElement>('[data-rules-ok]')?.focus(),
        50,
      );
  }, [needed]);
  if (!needed) return null;
  return (
    <section
      className="city-float city-rules"
      role="dialog"
      aria-modal="false"
      aria-labelledby="city-rules-title"
    >
      <h2 id="city-rules-title" className="city-rules__title">
        {CITY_TEXT.rulesTitle}
      </h2>
      <ol className="city-rules__list">
        {CITY_RULES.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
      <Button data-rules-ok="" onClick={() => void accept()}>
        {CITY_TEXT.rulesOk}
      </Button>
    </section>
  );
}

/** REQ-9 and AC-1.7: the connection line under the bar. */
export function ConnectionBanner({
  onRetry,
  onTakeover,
}: {
  onRetry: () => void;
  onTakeover: () => void;
}) {
  const status = useCityStore((s) => s.status);
  if (status === 'lost')
    return (
      <p className="city-banner" role="status">
        {CITY_TEXT.lost}
      </p>
    );
  if (status === 'failed')
    return (
      <p className="city-banner city-banner--failed" role="alert">
        {CITY_TEXT.gaveUp}{' '}
        <Button size="sm" variant="outline" onClick={onRetry}>
          {CITY_TEXT.retry}
        </Button>
      </p>
    );
  if (status === 'replaced')
    return (
      <p className="city-banner" role="status">
        {CITY_TEXT.replaced}{' '}
        <Button size="sm" variant="outline" onClick={onTakeover}>
          {CITY_TEXT.useHere}
        </Button>
      </p>
    );
  return null;
}
