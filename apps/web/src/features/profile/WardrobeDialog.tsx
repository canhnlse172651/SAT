import { type DrawableFigure, PROFILE_MESSAGES as M, STORE_PATH } from '@sat/shared';
import { useEffect, useState } from 'react';
import { Button, ConfirmDialog, Dialog } from '../../components';
import { useToastStore } from '../toast/toast-store';
import { BasicChoices } from './BasicChoices';
import { figureMark as mark, useFigureDirty, useFigureStore } from './figure-store';
import { FigurePreview } from './FigurePreview';
import { OwnedItemsGrid } from './OwnedItemsGrid';

/**
 * The "Nhân vật của tôi" modal (011 AC-16.11 – AC-16.21, AC-17.1 – AC-17.10): full screen below 1024 px, a centred dialog
 * from 1024 px, the preview always visible on top (AC-16.17). Closing and "Đến Cửa hàng" go through the host, which asks
 * about unsaved changes first; saving keeps the modal open (AC-17.1).
 */
export function WardrobeDialog({
  open,
  onClose,
  onStore,
}: {
  open: boolean;
  onClose: () => void;
  onStore: (path: string) => void;
}) {
  const saved = useFigureStore((s) => s.saved);
  const draft = useFigureStore((s) => s.draft);
  const busy = useFigureStore((s) => s.busy);
  const items = useFigureStore((s) => s.items);
  const loadItems = useFigureStore((s) => s.loadItems);
  const setDraft = useFigureStore((s) => s.setDraft);
  const discard = useFigureStore((s) => s.discard);
  const save = useFigureStore((s) => s.save);
  const reset = useFigureStore((s) => s.reset);
  const push = useToastStore((s) => s.push);
  const dirty = useFigureDirty();
  const [confirmReset, setConfirmReset] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // every opening: the saved figure is the current one (AC-16.19) and the owned items are fetched fresh
  useEffect(() => {
    if (!open) return;
    discard();
    void loadItems();
  }, [open, discard, loadItems]);

  // NFR-9: "fg:modal-open" (the button) → "fg:modal-ready" once the tiles are rendered
  useEffect(() => {
    if (open && items.status === 'ok') requestAnimationFrame(() => mark('fg:modal-ready'));
  }, [open, items.status]);

  const pick = (f: DrawableFigure) => {
    mark('fg:pick');
    setError(null);
    setDraft(f);
  };
  const onSave = async () => {
    const err = await save();
    setError(err);
    if (err) push(err, 'error');
    else push(M.figureSaved, 'success');
  };
  const onReset = async () => {
    const err = await reset();
    setConfirmReset(false);
    setError(err);
    if (err) push(err, 'error');
    else push(M.figureReset, 'success');
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        title="Nhân vật của tôi"
        size="xl"
        className="fg-modal"
        // the footer's "Đóng" is the one way out (AC-16.11); Esc and the scrim still close
        closeButton={false}
        footer={
          <div className="fg-modal__actions">
            {dirty && <p className="fg-dirty small">{M.unsaved}</p>}
            <Button
              onClick={() => void onSave()}
              disabled={!dirty || items.status !== 'ok'}
              loading={busy}
            >
              Lưu
            </Button>
            <Button variant="outline" onClick={discard} disabled={!dirty || busy}>
              Hủy thay đổi
            </Button>
            <Button variant="ghost" onClick={() => setConfirmReset(true)} disabled={!saved || busy}>
              Đặt lại mặc định
            </Button>
            <Button variant="ghost" onClick={() => onStore(STORE_PATH)}>
              {M.toStore}
            </Button>
            <Button variant="ghost" onClick={onClose}>
              Đóng
            </Button>
          </div>
        }
      >
        <div className="fg-modal__preview">
          <FigurePreview figure={draft} interactive />
        </div>
        {error && (
          <p className="err-msg" role="alert">
            {error}
          </p>
        )}
        <BasicChoices figure={draft} disabled={busy} onChange={pick} />
        <OwnedItemsGrid
          figure={draft}
          status={items.status}
          ids={items.ids}
          disabled={busy || draft.base === 'neutral'}
          onChange={pick}
          onRetry={() => void loadItems()}
          onStore={onStore}
        />
      </Dialog>
      <ConfirmDialog
        open={confirmReset}
        title="Đặt lại mặc định"
        message={M.confirmReset}
        confirmLabel="Đặt lại"
        loading={busy}
        onConfirm={() => void onReset()}
        onCancel={() => setConfirmReset(false)}
      />
    </>
  );
}
