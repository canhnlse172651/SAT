import { PROFILE_MESSAGES as M, type PhotoKind } from '@sat/shared';
import { BottomSheet } from '../../components';

const TITLE: Record<PhotoKind, string> = {
  avatar: 'Đổi ảnh đại diện',
  cover: 'Đổi ảnh bìa',
};

/** AC-5.1: the picker sheet of a camera button on S10. */
export function PhotoSheet({
  kind,
  onClose,
}: {
  kind: PhotoKind;
  hasPhoto: boolean;
  onClose: () => void;
}) {
  return (
    <BottomSheet open onClose={onClose} title={TITLE[kind]}>
      <p className="small muted">{M.pickerLine}</p>
    </BottomSheet>
  );
}
