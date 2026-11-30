import { TEMPLE_RULES, clampPrayer, prayerLength } from '@sat/shared';
import { useState } from 'react';
import { Button, Dialog, Textarea } from '../../components';
import { useTitleFocus } from '../lucky/use-title-focus';
import { useTempleStore } from './temple-store';
import { TEMPLE_TEXT } from './temple-text';

/** "Bỏ lời cầu nguyện đang viết?" (AC-7.4): its title takes the focus (AC-15.3); Esc = "Tiếp tục viết". */
function DiscardDialog({ onKeep, onDiscard }: { onKeep: () => void; onDiscard: () => void }) {
  const ref = useTitleFocus<HTMLDivElement>();
  return (
    <Dialog
      open
      onClose={onKeep}
      title={TEMPLE_TEXT.discardQ}
      role="alertdialog"
      size="sm"
      layout="confirm"
      footer={
        <>
          <Button variant="outline" onClick={onKeep}>
            {TEMPLE_TEXT.keepWriting}
          </Button>
          <Button variant="danger" onClick={onDiscard}>
            {TEMPLE_TEXT.discard}
          </Button>
        </>
      }
    >
      <div ref={ref} />
    </Dialog>
  );
}

/**
 * The "Cầu nguyện" box (024 REQ-7, AC-8.1, AC-8.2): the field (focused on open, AC-15.3), "{n}/500", "Hôm nay: {k}/10 …",
 * the line that the teacher reads prayers — always above the buttons —, "Hủy" / "Gửi lời cầu nguyện". Leaving with text
 * asks first; a failed send keeps the box and the text.
 */
export function PrayerDialog({ onClose, onSent }: { onClose: () => void; onSent: () => void }) {
  const today = useTempleStore((s) => s.data?.prayersToday ?? 0);
  const sending = useTempleStore((s) => s.sending);
  const pray = useTempleStore((s) => s.pray);
  const [text, setText] = useState('');
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const blank = text.trim().length === 0;

  const cancel = () => {
    if (blank) onClose();
    else setAsking(true);
  };
  const send = async () => {
    if (blank || sending) return;
    setError(null);
    const out = await pray(text);
    if (out.ok) onSent();
    else if (out.message) setError(out.message);
  };

  return (
    <>
      <Dialog
        open={!asking}
        onClose={cancel}
        title={TEMPLE_TEXT.prayTitle}
        size="md"
        className="temple-dialog"
        footer={
          <div className="temple-pray__foot">
            <p className="temple-pray__teacher">{TEMPLE_TEXT.teacherReads}</p>
            <div className="temple-pray__buttons">
              <Button variant="outline" onClick={cancel}>
                {TEMPLE_TEXT.cancel}
              </Button>
              <Button disabled={blank} loading={sending} onClick={() => void send()}>
                {TEMPLE_TEXT.send}
              </Button>
            </div>
          </div>
        }
      >
        <Textarea
          label={TEMPLE_TEXT.prayField}
          placeholder={TEMPLE_TEXT.prayPlaceholder}
          value={text}
          rows={6}
          data-autofocus
          error={touched && blank ? TEMPLE_TEXT.empty : undefined}
          onBlur={() => setTouched(true)}
          onChange={(e) => {
            setText(clampPrayer(e.target.value));
            setError(null);
          }}
        />
        <div className="temple-pray__meta">
          <span aria-live="polite">{TEMPLE_TEXT.counter(prayerLength(text.trim()))}</span>
          <span>{TEMPLE_TEXT.today(Math.min(today, TEMPLE_RULES.prayersPerDay))}</span>
        </div>
        {error && (
          <p className="temple-error" role="alert">
            {error}
          </p>
        )}
      </Dialog>
      {asking && (
        <DiscardDialog
          onKeep={() => setAsking(false)}
          onDiscard={() => {
            setAsking(false);
            onClose();
          }}
        />
      )}
    </>
  );
}
