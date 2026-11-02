import { GAME_RULES } from '@sat/shared';
import { Button, Dialog } from '../../components';

/** AC-2.4: "Cách chơi" — controls, lives, answering, how xu are earned and the daily limit. */
export function HowToPlayDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Cách chơi"
      footer={
        <Button onClick={onClose} data-autofocus>
          Đã hiểu
        </Button>
      }
    >
      <ul className="game-howto">
        <li>
          <strong>Điều khiển:</strong> vuốt trái / phải hoặc phím ← / → để đổi làn, vuốt lên hoặc
          phím ↑ / Space để nhảy, vuốt xuống hoặc phím ↓ để cúi trượt.
        </li>
        <li>
          <strong>Mạng:</strong> bạn có 3 mạng; va vào chướng ngại hoặc chạy qua cổng sai mất 1
          mạng, hết mạng thì lượt kết thúc.
        </li>
        <li>
          <strong>Trả lời câu hỏi:</strong> khi câu hỏi tiếng Trung hiện ở trên, hãy chạy vào làn có
          đáp án đúng.
        </li>
        <li>
          <strong>Xu:</strong> mỗi đồng xu nhặt được là {GAME_RULES.xuPerCoin} xu, mỗi câu trả lời
          đúng thêm {GAME_RULES.xuPerCorrect} xu. Mỗi ngày bạn nhận tối đa {GAME_RULES.dailyCap} xu.
        </li>
      </ul>
    </Dialog>
  );
}
