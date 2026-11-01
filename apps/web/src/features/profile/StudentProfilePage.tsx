import { PROFILE_MESSAGES as M } from '@sat/shared';
import { useEffect } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { Button, ErrorState, Icon, Skeleton } from '../../components';
import { useDocumentTitle } from '../../lib/use-document-title';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { myProfilePath, rankingPath } from '../classes/paths';
import { useSessionStore } from '../session/session-store';
import { ClassRow } from './ClassRow';
import { ProfileHeader } from './ProfileHeader';
import { useStudentProfileStore } from './student-profile-store';
import './profile.css';

/**
 * S12 "Hồ sơ học viên" (011 REQ-8 … REQ-11): a classmate's cover, avatar and name and only the classes in common, with
 * their progress, Điểm xếp hạng and rank (AC-8.1, AC-8.2). Own id → S10 (AC-10.4); any refusal → A05 (AC-10.3);
 * "Quay lại" returns to the screen that opened it (S09 or S02 "Thành viên", AC-8.5).
 */
export function StudentProfilePage() {
  useDocumentTitle('Hồ sơ học viên');
  const { studentId = '' } = useParams();
  const me = useSessionStore((s) => s.user);
  const status = useStudentProfileStore((s) => s.status);
  const profile = useStudentProfileStore((s) => s.profile);
  const load = useStudentProfileStore((s) => s.load);
  const navigate = useNavigate();
  const self = me?.id === studentId;

  useEffect(() => {
    if (!self) void load(studentId);
  }, [studentId, self, load]);

  if (self) return <Navigate to={myProfilePath} replace />;
  if (status === 'notFound') return <NotFoundPage />;

  const back = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate(rankingPath);
  };
  const backButton = (
    <Button variant="ghost" size="sm" onClick={back} className="pf-back">
      <Icon name="back" size={18} />
      Quay lại
    </Button>
  );

  if (status === 'error')
    return (
      <div className="pf" data-screen="S12">
        {backButton}
        <ErrorState title={M.loadError} message="" onRetry={() => void load(studentId)} />
      </div>
    );
  if (!profile || profile.id !== studentId)
    return (
      <div className="pf" data-screen="S12">
        {backButton}
        <Skeleton height={260} />
      </div>
    );

  return (
    <div className="pf" data-screen="S12">
      {backButton}
      <ProfileHeader name={profile.displayName} avatar={profile.avatar} cover={profile.cover} />
      <section className="card pf-block" aria-labelledby="pf-common">
        <h2 id="pf-common" className="pf-block__title">
          Lớp học chung ({profile.classes.length})
        </h2>
        <ul className="pf-classes">
          {profile.classes.map((c) => (
            <ClassRow key={c.id} c={c} rankLink={false} />
          ))}
        </ul>
      </section>
    </div>
  );
}
