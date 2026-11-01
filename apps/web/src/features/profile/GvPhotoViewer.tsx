import {
  type GvPhoto,
  PROFILE_MESSAGES as M,
  type PhotoKind,
  formatVnDate,
  formatVnTime,
  gvPhotoSchema,
} from '@sat/shared';
import { useEffect, useState } from 'react';
import { Avatar, Button, ConfirmDialog, Dialog, ErrorState, Skeleton } from '../../components';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useToastStore } from '../toast/toast-store';

const KIND: Record<PhotoKind, string> = { avatar: 'ảnh đại diện', cover: 'ảnh bìa' };
const TITLE: Record<PhotoKind, string> = { avatar: 'Ảnh đại diện', cover: 'Ảnh bìa' };

/**
 * 011 AC-12.3, REQ-13: the GV's enlarged view of an HV's photo — when the HV updated it (VN time), "Gỡ ảnh" (only for an own
 * photo) with confirmation, and "Đóng". A photo the HV changed meanwhile is not removed; the new one is shown (AC-13.3).
 */
export function GvPhotoViewer({
  studentId,
  kind,
  onClose,
  onRemoved,
}: {
  studentId: string;
  kind: PhotoKind;
  onClose: () => void;
  onRemoved: () => void;
}) {
  const push = useToastStore((s) => s.push);
  const [data, setData] = useState<GvPhoto | null>(null);
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    let gone = false;
    apiRequest<unknown>(`/students/${encodeURIComponent(studentId)}/photos/${kind}`)
      .then((r) => {
        if (gone) return;
        setData(gvPhotoSchema.parse(r));
        setStatus('ok');
      })
      .catch(() => {
        if (!gone) setStatus('error');
      });
    return () => {
      gone = true;
    };
  }, [studentId, kind]);

  const remove = async () => {
    const photo = data?.photo;
    if (!photo || !data) return;
    setBusy(true);
    try {
      await apiRequest<unknown>(
        `/students/${encodeURIComponent(studentId)}/photos/${kind}?expected=${encodeURIComponent(photo.fileId)}`,
        { method: 'DELETE' },
      );
      push(M.gvRemoved, 'success');
      onRemoved();
      onClose();
    } catch (err) {
      setConfirm(false);
      if (err instanceof ApiError && err.status === 409) {
        // AC-13.3: show the photo the HV has now.
        const details = err.details as { photo?: GvPhoto['photo'] } | undefined;
        setData({ ...data, photo: details?.photo ?? null });
        setNote(M.photoChanged);
      } else push(M.uploadFailed, 'error');
    } finally {
      setBusy(false);
    }
  };

  const name = data?.displayName ?? '';
  const photo = data?.photo ?? null;
  return (
    <>
      <Dialog
        open={!confirm}
        onClose={onClose}
        title={data ? `${TITLE[kind]} · ${name}` : TITLE[kind]}
        size="md"
        className="gv-photo"
        footer={
          <div className="crop-actions">
            {photo && (
              <Button variant="danger-outline" onClick={() => setConfirm(true)} disabled={busy}>
                Gỡ ảnh
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>
              Đóng
            </Button>
          </div>
        }
      >
        {status === 'error' ? (
          <ErrorState title="Không tải được ảnh." message="" />
        ) : !data ? (
          <Skeleton height={240} />
        ) : (
          <div className="gv-photo__body">
            {note && (
              <p className="err-msg" role="alert">
                {note}
              </p>
            )}
            {photo ? (
              <img
                className={`gv-photo__img gv-photo__img--${kind}`}
                src={photo.url}
                alt={`${TITLE[kind]} của ${name}`}
              />
            ) : kind === 'avatar' ? (
              <Avatar name={name} size="xxl" />
            ) : (
              <span
                className="pf-cover__default gv-photo__cover"
                role="img"
                aria-label={`Ảnh bìa của ${name}`}
              />
            )}
            <p className="small muted">
              {photo
                ? `Học viên cập nhật lúc ${formatVnDate(new Date(photo.updatedAt))} ${formatVnTime(new Date(photo.updatedAt))}`
                : `Học viên đang dùng ${KIND[kind]} mặc định.`}
            </p>
          </div>
        )}
      </Dialog>
      <ConfirmDialog
        open={confirm}
        title="Gỡ ảnh"
        message={`Gỡ ${KIND[kind]} của ${name}? Ảnh sẽ bị xóa vĩnh viễn và học viên sẽ nhận được thông báo.`}
        confirmLabel="Gỡ ảnh"
        tone="danger"
        loading={busy}
        onConfirm={() => void remove()}
        onCancel={() => setConfirm(false)}
      />
    </>
  );
}
