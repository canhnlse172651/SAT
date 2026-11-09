import { Button, Dialog } from '../../components';
import { LUCKY_TEXT } from './lucky-text';
import { useTitleFocus } from './use-title-focus';

/** "Cách chơi": the 5 lines of §7 and "Tôi đã hiểu" (021 REQ-14). */
export function RulesDialog({ onClose }: { onClose: () => void }) {
  const ref = useTitleFocus<HTMLDivElement>();
  return (
    <Dialog
      open
      title={LUCKY_TEXT.rules}
      onClose={onClose}
      closeButton={false}
      className="lucky-dialog"
      footer={<Button onClick={onClose}>{LUCKY_TEXT.rulesOk}</Button>}
    >
      <div ref={ref}>
        <ol className="lucky-rules">
          {LUCKY_TEXT.rulesLines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </div>
    </Dialog>
  );
}
