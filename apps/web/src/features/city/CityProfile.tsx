import { CITY_PROFILE_TEXT, CITY_TEXT, cityProfileClasses } from '@sat/shared';
import { useState } from 'react';
import { Avatar, Button, Dialog } from '../../components';
import { useCityStore } from './city-store';
import type { PlayerActions } from './CityDialogs';

/** A photo of the card: the access-checked address, or 011's default look when there is none or it cannot load. */
function Cover({ url, name }: { url: string | null; name: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const label = CITY_PROFILE_TEXT.cover(name);
  return url && failed !== url ? (
    <img className="city-profile__cover-img" src={url} alt={label} onError={() => setFailed(url)} />
  ) : (
    <span className="city-profile__cover-default" role="img" aria-label={label} />
  );
}

/**
 * V26-106 (020 REQ-16): the "Hồ sơ" card of another HV met in the city — opened by a tap on their chibi or floating name
 * when within 3 map metres (AC-16.1), or by "Hồ sơ" in "Người chơi online" / the player card (keyboard, AC-16.7). It
 * shows only the cover, avatar, Họ tên and "Đang học: …" (AC-16.3, AC-16.4); "Trò chuyện" invites as everywhere else, or
 * opens the existing private chat with them (AC-16.5); "Chặn" / "Bỏ chặn", "Đóng", Esc and a tap outside (AC-16.6). The
 * 023 / 020 dark frame (`city-card`: ≈ 70 %, 24 px corners, opaque with reduced transparency — AC-16.7); a dialog named
 * by the Họ tên. The Họ tên and "Đang bận" follow the city live; the card closes when the HV leaves the city (store).
 */
export function PlayerProfile({ actions }: { actions: PlayerActions }) {
  const profile = useCityStore((s) => s.profile);
  const player = useCityStore((s) => (s.profile ? s.players[s.profile.id] : undefined));
  const chat = useCityStore((s) => s.chat);
  const close = useCityStore((s) => s.closeProfile);
  const retry = useCityStore((s) => s.loadProfile);
  const setChatOpen = useCityStore((s) => s.setChatOpen);
  const unblock = useCityStore((s) => s.unblock);
  if (!profile || !player) return null;

  const name = player.name;
  const data = profile.status === 'ok' ? profile.data : null;
  const blocked = actions.blocked(player.id);
  // AC-16.5: a private chat with them is already open — "Trò chuyện" shows it instead of a new invitation
  const chatting = chat !== null && chat.with.id === player.id && !chat.ended;
  const busy = player.busy && !chatting;

  return (
    <Dialog
      open
      title={name}
      size="sm"
      onClose={close}
      className="city-card city-profile"
      footer={
        <>
          {chatting ? (
            <Button
              onClick={() => {
                close();
                setChatOpen(true);
              }}
            >
              {CITY_TEXT.chat}
            </Button>
          ) : (
            !busy &&
            !blocked && (
              <Button disabled={!actions.canChat(player)} onClick={() => actions.onChat(player)}>
                {CITY_TEXT.chat}
              </Button>
            )
          )}
          {blocked ? (
            <Button variant="outline" onClick={() => void unblock(player.id, name)}>
              {CITY_TEXT.unblock}
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => actions.onBlock(player.id, name)}>
              {CITY_TEXT.block}
            </Button>
          )}
          <Button variant="ghost" onClick={close}>
            {CITY_TEXT.close}
          </Button>
        </>
      }
    >
      <div className="city-profile__cover" data-player={player.id}>
        <Cover url={data?.coverUrl ?? null} name={name} />
        <span className="city-profile__label">{CITY_PROFILE_TEXT.title}</span>
        <span
          className="city-profile__avatar"
          role="img"
          aria-label={CITY_PROFILE_TEXT.avatar(name)}
        >
          <span aria-hidden="true">
            <Avatar name={name} src={data?.avatarUrl ?? undefined} size="xxl" />
          </span>
        </span>
      </div>
      <div className="city-profile__info">
        {profile.status === 'error' ? (
          <p className="city-profile__line" role="alert">
            {CITY_PROFILE_TEXT.failed}{' '}
            <Button size="sm" variant="outline" onClick={() => void retry()}>
              {CITY_TEXT.retry}
            </Button>
          </p>
        ) : (
          <p className="city-profile__line" aria-busy={profile.status === 'loading'}>
            {data ? cityProfileClasses(data.classLine) : CITY_PROFILE_TEXT.loading}
          </p>
        )}
        {(busy || actions.near(player.id)) && (
          <div className="city-profile__chips">
            {actions.near(player.id) && <span className="city-chip">{CITY_TEXT.near}</span>}
            {busy && <span className="city-chip city-chip--busy">{CITY_TEXT.busy}</span>}
          </div>
        )}
      </div>
    </Dialog>
  );
}
