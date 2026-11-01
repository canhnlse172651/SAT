import { PROFILE_MESSAGES as M, type PhotoKind } from '@sat/shared';
import { useRef, useState } from 'react';
import { BottomSheet, ConfirmDialog, Icon } from '../../components';
import { useToastStore } from '../toast/toast-store';
import { CropDialog } from './CropDialog';
import { type PhotoSource, readPhoto } from './photo-file';
import { useProfileStore } from './profile-store';

const TITLE: Record<PhotoKind, string> = {
  avatar: 'Đổi ảnh đại diện',
  cover: 'Đổi ảnh bìa',
};
const REMOVE: Record<PhotoKind, string> = {
  avatar: 'Gỡ ảnh đại diện',
  cover: 'Gỡ ảnh bìa',
};
const ACCEPT = 'image/jpeg,image/png,image/webp';

/**
 * AC-5.1: the sheet of a camera button on S10 — pick a file, take a photo, or (with an own photo, AC-7.4) remove it.
 * The file is checked before the cropper opens and errors show in the sheet (REQ-6).
 */
export function PhotoSheet({
  kind,
  hasPhoto,
  onClose,
}: {
  kind: PhotoKind;
  hasPhoto: boolean;
  onClose: () => void;
}) {
  const removePhoto = useProfileStore((s) => s.removePhoto);
  const push = useToastStore((s) => s.push);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<PhotoSource | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setBusy(true);
    const r = await readPhoto(file, kind);
    setBusy(false);
    if ('error' in r) setError(r.error);
    else setSource(r.source);
  };
  const remove = async () => {
    setBusy(true);
    try {
      await removePhoto(kind);
      push(kind === 'avatar' ? M.avatarRemoved : M.coverRemoved, 'success');
      onClose();
    } catch {
      push(M.uploadFailed, 'error');
      setBusy(false);
      setConfirm(false);
    }
  };

  if (source)
    return (
      <CropDialog
        kind={kind}
        source={source}
        onClose={(saved) => {
          source.bitmap.close();
          if (saved) onClose();
          else setSource(null);
        }}
      />
    );

  return (
    <>
      <BottomSheet open={!confirm} onClose={onClose} title={TITLE[kind]}>
        <div className="photo-sheet">
          <p className="small muted">{M.pickerLine}</p>
          <button
            type="button"
            className="pf-row"
            onClick={() => fileInput.current?.click()}
            disabled={busy}
          >
            <span className="pf-row__ic">
              <Icon name="image" />
            </span>
            <span className="pf-row__main">
              <span className="pf-row__title">Chọn ảnh từ thiết bị</span>
            </span>
          </button>
          <button
            type="button"
            className="pf-row"
            onClick={() => cameraInput.current?.click()}
            disabled={busy}
          >
            <span className="pf-row__ic">
              <Icon name="camera" />
            </span>
            <span className="pf-row__main">
              <span className="pf-row__title">Chụp ảnh</span>
            </span>
          </button>
          {hasPhoto && (
            <button
              type="button"
              className="pf-row pf-row--danger"
              onClick={() => setConfirm(true)}
              disabled={busy}
            >
              <span className="pf-row__ic">
                <Icon name="trash" />
              </span>
              <span className="pf-row__main">
                <span className="pf-row__title">{REMOVE[kind]}</span>
              </span>
            </button>
          )}
          {error && (
            <p className="err-msg" role="alert">
              {error}
            </p>
          )}
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPT}
            hidden
            aria-label="Chọn ảnh từ thiết bị"
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <input
            ref={cameraInput}
            type="file"
            accept={ACCEPT}
            capture={kind === 'avatar' ? 'user' : 'environment'}
            hidden
            aria-label="Chụp ảnh"
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
      </BottomSheet>
      <ConfirmDialog
        open={confirm}
        title={REMOVE[kind]}
        message={kind === 'avatar' ? M.confirmRemoveAvatar : M.confirmRemoveCover}
        confirmLabel="Gỡ ảnh"
        tone="danger"
        loading={busy}
        onConfirm={() => void remove()}
        onCancel={() => setConfirm(false)}
      />
    </>
  );
}
