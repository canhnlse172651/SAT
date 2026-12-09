import { DEFAULT_FIGURE, PROFILE_MESSAGES as M, WARDROBE_QUERY } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { useBlocker, useLocation, useNavigate, useSearchParams } from 'react-router';
import { Button, ConfirmDialog, ErrorState, Skeleton } from '../../components';
import { figureMark, useFigureDirty, useFigureStore } from './figure-store';
import { openVillageToStore } from '../village/store-walk';
import { FigurePreview } from './FigurePreview';
import { WardrobeDialog } from './WardrobeDialog';

const [HOP_KEY = 'hop', HOP_VALUE = ''] = WARDROBE_QUERY.split('=');
const hasHop = (search: string) => new URLSearchParams(search).get(HOP_KEY) === HOP_VALUE;

/**
 * "Nhân vật của tôi" on S10 (011 REQ-16 … REQ-18): the saved figure, animated and display-only (AC-16.1), and the button
 * that opens the modal. The modal lives in the URL (`?hop=nhan-vat`, AC-16.19): opened by the button it is closed with
 * Back; opened from a link (017 "Mặc ngay") it shows once the figure has loaded. Unsaved changes are asked about before
 * the modal closes or S10 is left (AC-17.6). "Đến Cửa hàng" (AC-16.18, V26-105) opens the S26 map, where the chibi walks to the
 * "Cửa hàng" door (019 REQ-17) — Back on S26 comes here again with the modal open (its `?hop=nhan-vat` entry, 019 AC-18.3).
 */
export function FigureSection() {
  const status = useFigureStore((s) => s.status);
  const saved = useFigureStore((s) => s.saved);
  const load = useFigureStore((s) => s.load);
  const discard = useFigureStore((s) => s.discard);
  const dirty = useFigureDirty();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const requested = params.get(HOP_KEY) === HOP_VALUE;
  const open = requested && status === 'ok';

  useEffect(() => {
    void load();
  }, [load]);

  // AC-17.8: no modal without a loaded figure — a deep link is dropped when the figure fails to load
  useEffect(() => {
    if (requested && status === 'error') {
      const next = new URLSearchParams(location.search);
      next.delete(HOP_KEY);
      void navigate({ search: next.toString() }, { replace: true });
    }
  }, [requested, status, location.search, navigate]);

  // TC-056: a deep link (017 "Mặc ngay" / "Mặc trong Nhân vật của tôi") lands on `?hop=nhan-vat` with no entry of its own,
  // so Back would leave S10. Its entry becomes plain S10 and the modal is pushed on top — Back then only closes the modal,
  // exactly like a modal opened with the button (AC-16.19, AC-17.6).
  const reopen = useRef(false);
  const viaButton = (location.state as { wardrobe?: boolean } | null)?.wardrobe === true;
  useEffect(() => {
    if (!requested || viaButton) return;
    const next = new URLSearchParams(location.search);
    next.delete(HOP_KEY);
    reopen.current = true;
    void navigate({ search: next.toString() }, { replace: true });
  }, [requested, viaButton, location.search, navigate]);
  useEffect(() => {
    if (requested || !reopen.current) return;
    reopen.current = false;
    void navigate({ search: `?${WARDROBE_QUERY}` }, { state: { wardrobe: true } });
  }, [requested, navigate]);

  // AC-17.6: closing the modal (Đóng, Esc, scrim, Back) or leaving S10 with unsaved changes asks first
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      (currentLocation.pathname !== nextLocation.pathname ||
        (hasHop(currentLocation.search) && !hasHop(nextLocation.search))),
  );

  const openModal = () => {
    figureMark('fg:modal-open');
    void navigate({ search: `?${WARDROBE_QUERY}` }, { state: { wardrobe: true } });
  };
  const closeModal = () => {
    if (viaButton) void navigate(-1);
    else {
      const next = new URLSearchParams(location.search);
      next.delete(HOP_KEY);
      void navigate({ search: next.toString() }, { replace: true });
    }
  };

  return (
    <section
      className="card pf-block pf-figure"
      aria-labelledby="pf-figure"
      data-figure-dirty={dirty}
    >
      <h2 id="pf-figure" className="pf-block__title">
        Nhân vật của tôi
      </h2>
      {status === 'error' ? (
        <ErrorState title={M.figureLoadError} message="" onRetry={() => void load()} />
      ) : status !== 'ok' ? (
        <Skeleton height={300} />
      ) : (
        <div className="fg-area">
          <FigurePreview
            figure={saved ?? DEFAULT_FIGURE}
            running={!open}
            readyMark="fg:area-drawn"
          />
        </div>
      )}
      <p className="small muted">{M.figureSeenBy}</p>
      <Button onClick={openModal} disabled={status !== 'ok'}>
        Nhân vật của tôi
      </Button>

      {open && (
        <WardrobeDialog open onClose={closeModal} onStore={() => openVillageToStore(navigate)} />
      )}

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Thay đổi chưa lưu"
        message={M.leaveFigure}
        confirmLabel={M.leave}
        cancelLabel={M.stay}
        onConfirm={() => {
          discard();
          blocker.proceed?.();
        }}
        onCancel={() => blocker.reset?.()}
      />
    </section>
  );
}
