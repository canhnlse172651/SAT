import { CLASS_MESSAGES as M, formatDay, startsOnLine } from '@sat/shared';
import { type CSSProperties, useEffect } from 'react';
import { Link } from 'react-router';
import { Avatar, ErrorState, HskBadge, Icon, Skeleton } from '../../components';
import { useDocumentTitle } from '../../lib/use-document-title';
import { useSessionStore } from '../session/session-store';
import { ClassStatusChip, ProgressLine } from './ClassBits';
import { useMyClassesStore } from './my-classes-store';
import { myClassPath } from './paths';
import './classes.css';

/** Decorative glyphs on the class covers (V26-6), cycled by position. */
const GLYPHS = ['学', '书', '语', '文', '习', '读'];

/** S01 Lớp của tôi (REQ-12). */
export function MyClassesPage() {
  useDocumentTitle('Lớp của tôi');
  const name = useSessionStore((s) => s.user?.displayName ?? '');
  const status = useMyClassesStore((s) => s.listStatus);
  const classes = useMyClassesStore((s) => s.classes);
  const load = useMyClassesStore((s) => s.loadClasses);

  useEffect(() => {
    void load();
  }, [load]);

  if (status === 'error' && !classes.length)
    return <ErrorState title="Không tải được lớp của bạn." />;
  if (status !== 'ok' && !classes.length) return <Skeleton height={200} />;
  if (!classes.length)
    return (
      <div className="empty hv-pad" data-screen="S01">
        <h3>{M.noMyClasses}</h3>
      </div>
    );

  const first = name.trim().split(/\s+/).at(-1) ?? name;
  return (
    <div data-screen="S01" className="hv-pad">
      <div className="hv-hello-card">
        <Avatar name={name} size="lg" />
        <div>
          <h2 className="hv-hello">Chào {first}!</h2>
          <p className="small muted">{classes.length} lớp</p>
        </div>
      </div>
      <ul className="hv-cards">
        {classes.map((c, i) => (
          <li key={c.id}>
            <Link
              to={myClassPath(c.id)}
              className={`hv-class-card ${c.status === 'ended' ? 'is-ended' : ''}`}
            >
              <span
                className="hv-class-card__cover"
                style={{ '--hc': `var(--hsk${c.curriculum.hsk})` } as CSSProperties}
              >
                <span className="hv-class-card__glyph" lang="zh-Hans" aria-hidden="true">
                  {GLYPHS[i % GLYPHS.length]}
                </span>
                <HskBadge level={c.curriculum.hsk} />
              </span>
              <span className="hv-class-card__body">
                <span className="hv-class-card__top">
                  <span className="hv-class-card__name">{c.name}</span>
                  <ClassStatusChip status={c.status} />
                </span>
                <span className="hv-class-card__meta small muted">
                  <span className="cls-cur">
                    <Icon name="clock" size={14} />
                    {formatDay(c.startDate)}
                  </span>
                  <span className="cls-cur">
                    <Icon name="book" size={14} />
                    {c.curriculum.name}
                  </span>
                </span>
                {c.status === 'upcoming' ? (
                  <span className="cls-callout">{startsOnLine(c.startDate)}</span>
                ) : (
                  c.progress && c.progress.total > 0 && <ProgressLine progress={c.progress} />
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
