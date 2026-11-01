import {
  PROFILE_MESSAGES as M,
  type PhotoKind,
  type ProfileClass,
  RANKING_MESSAGES,
  classLine,
  formatScore,
  formatDay,
} from '@sat/shared';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Button, ErrorState, HskBadge, Icon, Skeleton } from '../../components';
import { useDocumentTitle } from '../../lib/use-document-title';
import { LogoutButton } from '../account/LogoutButton';
import { PasswordScreen } from '../account/PasswordScreen';
import { Notice } from '../auth/Notice';
import { ClassStatusChip } from '../classes/ClassBits';
import { classRankingPath, myClassPath } from '../classes/paths';
import { FigureSection } from './FigureSection';
import { PhotoSheet } from './PhotoSheet';
import { ProfileHeader } from './ProfileHeader';
import { useProfileStore } from './profile-store';
import './profile.css';

/** One class of "Lớp đang học" (AC-2.1 … AC-2.4, AC-3.1, AC-3.2, AC-3.4). */
function ClassRow({ c, onRetry }: { c: ProfileClass; onRetry?: () => void }) {
  const p = c.progress;
  const pct = p && p.total > 0 ? Math.round((p.done / p.total) * 100) : null;
  return (
    <li className="pf-class">
      <div className="pf-class__top">
        <Link className="pf-class__name" to={myClassPath(c.id)}>
          {c.name}
        </Link>
        <ClassStatusChip status={c.status} />
      </div>
      <p className="pf-class__cur small muted">
        <span>{c.curriculum.name}</span>
        <HskBadge level={c.curriculum.hsk} />
      </p>
      {c.status === 'upcoming' ? (
        <p className="pf-class__line small">Bắt đầu ngày {formatDay(c.startDate)}</p>
      ) : (
        <>
          <div className="pf-class__stats">
            {pct === null ? (
              <span className="pf-stat">
                <b className="num">—</b>
                <span className="small muted">{M.noExercise}</span>
              </span>
            ) : (
              <span className="pf-stat">
                <b className="num">{pct}%</b>
                <span className="small muted num">
                  Bộ bài tập {p?.done}/{p?.total}
                </span>
              </span>
            )}
            {c.standing ? (
              <span className="pf-stat">
                <b className="num">{formatScore(c.standing.score)} điểm</b>
                <span className="small muted num">
                  {c.standing.rank
                    ? RANKING_MESSAGES.position(c.standing.rank, c.standing.total)
                    : 'Chưa có hạng'}
                </span>
              </span>
            ) : (
              <span className="pf-stat pf-stat--error">
                <span className="small">{M.standingsError}</span>
                {onRetry && (
                  <Button variant="ghost" size="sm" onClick={onRetry}>
                    Thử lại
                  </Button>
                )}
              </span>
            )}
          </div>
          {pct !== null && (
            <span className="pf-bar" aria-hidden="true">
              <span style={{ width: `${pct}%` }} />
            </span>
          )}
          <Link className="pf-class__rank small" to={classRankingPath(c.id)}>
            Xem xếp hạng
            <Icon name="fwd" size={14} />
          </Link>
        </>
      )}
    </li>
  );
}

/**
 * S10 "Hồ sơ của tôi" (011): a full-width personal wall — header with cover, avatar, name and class line (REQ-15), the
 * figure section (REQ-16 … REQ-18), "Thông tin cá nhân" (REQ-1), "Lớp đang học" (REQ-2, REQ-3) and "Bảo mật" (REQ-4).
 * Two columns from 1024 px (figure on the right), one column below with the figure under the header (AC-15.1, AC-15.2).
 */
export function ProfilePage() {
  useDocumentTitle('Hồ sơ của tôi');
  const status = useProfileStore((s) => s.status);
  const profile = useProfileStore((s) => s.profile);
  const load = useProfileStore((s) => s.load);
  const [changing, setChanging] = useState(false);
  const [picker, setPicker] = useState<PhotoKind | null>(null);

  useEffect(() => {
    void load();
  }, [load]);

  if (status === 'error' && !profile)
    return (
      <div className="pf" data-screen="S10">
        <h1 className="sr-only">Hồ sơ của tôi</h1>
        <ErrorState title={M.loadError} message="" onRetry={() => void load()} />
      </div>
    );
  if (!profile)
    return (
      <div className="pf" data-screen="S10">
        <h1 className="sr-only">Hồ sơ của tôi</h1>
        <Skeleton height={260} />
      </div>
    );

  const active = profile.classes.filter((c) => c.status === 'active').map((c) => c.name);
  return (
    <div className="pf" data-screen="S10">
      {profile.passwordFromEmail && (
        <Notice
          tone="neutral"
          icon="key"
          className="pf-notice"
          action={
            <Button size="sm" variant="outline" onClick={() => setChanging(true)}>
              Đổi mật khẩu
            </Button>
          }
        >
          {M.passwordHint}
        </Notice>
      )}

      <ProfileHeader
        name={profile.displayName}
        line={classLine(active)}
        avatar={profile.avatar}
        cover={profile.cover}
        onChange={setPicker}
      />

      <div className="pf-cols">
        <aside className="pf-side" aria-label="Nhân vật của tôi">
          <FigureSection />
        </aside>

        <div className="pf-main">
          <section className="card pf-block" aria-labelledby="pf-info">
            <h2 id="pf-info" className="pf-block__title">
              Thông tin cá nhân
            </h2>
            <dl className="pf-info">
              <div>
                <dt>Họ tên</dt>
                <dd>{profile.displayName}</dd>
              </div>
              <div>
                <dt>Email đăng nhập</dt>
                <dd>{profile.email}</dd>
              </div>
              <div>
                <dt>Số điện thoại</dt>
                <dd>{profile.phone ?? M.noPhone}</dd>
              </div>
            </dl>
            <p className="small muted">{M.contactTeacher}</p>
          </section>

          <section className="card pf-block" aria-labelledby="pf-classes">
            <h2 id="pf-classes" className="pf-block__title">
              Lớp đang học
            </h2>
            {profile.classes.length ? (
              <ul className="pf-classes">
                {profile.classes.map((c) => (
                  <ClassRow key={c.id} c={c} onRetry={() => void load()} />
                ))}
              </ul>
            ) : (
              <p className="pf-empty small muted">{M.noClass}</p>
            )}
          </section>

          <section className="card pf-block" aria-labelledby="pf-security">
            <h2 id="pf-security" className="pf-block__title">
              Bảo mật
            </h2>
            <button type="button" className="pf-row" onClick={() => setChanging(true)}>
              <span className="pf-row__ic">
                <Icon name="key" />
              </span>
              <span className="pf-row__main">
                <span className="pf-row__title">Đổi mật khẩu</span>
                <span className="small muted">{M.otherSessions}</span>
              </span>
              <Icon name="fwd" size={18} className="pf-row__chev" />
            </button>
            <LogoutButton variant="danger-outline" block icon />
          </section>
        </div>
      </div>

      {changing && <PasswordScreen onClose={() => setChanging(false)} onDone={() => void load()} />}
      {picker && (
        <PhotoSheet kind={picker} hasPhoto={!!profile[picker]} onClose={() => setPicker(null)} />
      )}
    </div>
  );
}
