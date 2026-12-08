import { Button, Dialog } from '../../components';
import { usePwaStore } from './pwa-store';
import './pwa.css';

/** The iOS / iPadOS share glyph: a square with an arrow pointing up (AC-4.1 illustration). */
function ShareGlyph() {
  return (
    <svg
      className="pwa-guide__glyph"
      viewBox="0 0 24 24"
      width="28"
      height="28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="Biểu tượng Chia sẻ"
    >
      <path d="M12 3v12" />
      <path d="M8 7l4-4 4 4" />
      <path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" />
    </svg>
  );
}

/**
 * 025 REQ-4: iPhone / iPad have no install offer, so "Cài ứng dụng" explains Safari's "Thêm vào MH chính" in 3 steps.
 * "Đã hiểu", the close button and Esc close it and give focus back to the button (Dialog, AC-4.4).
 */
export function IosInstallGuide() {
  const open = usePwaStore((s) => s.guideOpen);
  const close = usePwaStore((s) => s.closeGuide);
  if (!open) return null;
  return (
    <Dialog
      open
      onClose={close}
      title="Cài SAT lên màn hình chính"
      size="sm"
      footer={<Button onClick={close}>Đã hiểu</Button>}
    >
      <ol className="pwa-guide__steps">
        <li>
          <span className="pwa-guide__text">
            Chạm nút <strong>“Chia sẻ”</strong> (hình vuông có mũi tên hướng lên) trên thanh công cụ
            của trình duyệt.
          </span>
          <ShareGlyph />
        </li>
        <li>
          <span className="pwa-guide__text">
            Chọn <strong>“Thêm vào MH chính”</strong>.
          </span>
        </li>
        <li>
          <span className="pwa-guide__text">
            Chạm <strong>“Thêm”</strong>.
          </span>
        </li>
      </ol>
      <p className="pwa-guide__note">
        Sau khi cài, hãy mở SAT từ màn hình chính và đăng nhập lại một lần.
      </p>
      <p className="pwa-guide__note">
        Nếu bạn đang mở SAT trong Zalo, Facebook hoặc Messenger, hãy mở bằng Safari trước.
      </p>
    </Dialog>
  );
}
