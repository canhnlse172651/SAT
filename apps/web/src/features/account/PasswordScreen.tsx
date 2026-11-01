import { useEffect, useId, useRef, useState } from 'react';
import { Button, Icon, IconButton } from '../../components';
import { ChangePasswordForm } from './ChangePasswordForm';
import './account.css';

/** Prototype `FSDS.pw`: full-screen "Đổi mật khẩu" dialog on the phone. */
export function PasswordScreen({ onClose, onDone }: { onClose: () => void; onDone?: () => void }) {
  const formId = useId();
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    ref.current?.querySelector<HTMLElement>('input')?.focus();
    return () => previous?.focus();
  }, []);

  return (
    <div
      ref={ref}
      className="fsd"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div className="fsd-head">
        <IconButton aria-label="Đóng" icon={<Icon name="close" size={22} />} onClick={onClose} />
        <h2 id={titleId}>Đổi mật khẩu</h2>
      </div>
      <div className="fsd-body">
        <ChangePasswordForm
          formId={formId}
          confirmLabel="Xác nhận mật khẩu mới"
          onBusy={setBusy}
          onDone={() => {
            onDone?.();
            onClose();
          }}
        />
      </div>
      <div className="fsd-foot">
        <Button variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit" form={formId} loading={busy}>
          Lưu mật khẩu
        </Button>
      </div>
    </div>
  );
}
