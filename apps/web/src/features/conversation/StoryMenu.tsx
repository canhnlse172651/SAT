import { useEffect, useId, useRef, useState } from 'react';
import { Button, Dialog, Icon, Switch } from '../../components';
import { CONV_TEXT } from './conversation-text';
import type { SceneSettings } from './scene-settings';
import { STORY_TEXT } from './story-text';

/**
 * "Tùy chọn" of S31 (022 AC-18.3 – AC-18.5): the switches "Pinyin", "Nghĩa", "Tự động đọc" (with a Mandarin voice only)
 * and "Bắt đầu lại từ đầu" — asked with "Bắt đầu lại từ đầu?" when something would be lost. Closes on a click outside or
 * Esc; the focus goes back to the button (AC-21.2).
 */
export function StoryMenu({
  settings,
  onSettings,
  hasVoice,
  mustAsk,
  onRestart,
}: {
  settings: SceneSettings;
  onSettings: (s: Partial<SceneSettings>) => void;
  hasVoice: boolean;
  /** A stage is done or a turn was answered right in this run (AC-18.4). */
  mustAsk: boolean;
  onRestart: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (box.current?.contains(e.target as Node) || button.current?.contains(e.target as Node))
        return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    box.current?.querySelector<HTMLElement>('input, button')?.focus();
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const restart = () => {
    setOpen(false);
    if (mustAsk) setAsking(true);
    else {
      onRestart();
      button.current?.focus();
    }
  };
  const closeAsk = () => {
    setAsking(false);
    window.setTimeout(() => button.current?.focus(), 0);
  };

  return (
    <div className="story-menu">
      <button
        ref={button}
        type="button"
        className="story-bar__btn"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="more" size={18} />
        <span>{STORY_TEXT.options}</span>
      </button>
      {open && (
        <div
          ref={box}
          id={id}
          className="story-menu__box"
          role="group"
          aria-label={STORY_TEXT.options}
        >
          <Switch
            label={CONV_TEXT.pinyin}
            checked={settings.pinyin}
            onChange={(v: boolean) => onSettings({ pinyin: v })}
          />
          <Switch
            label={CONV_TEXT.meaning}
            checked={settings.meaning}
            onChange={(v: boolean) => onSettings({ meaning: v })}
          />
          {hasVoice && (
            <Switch
              label={CONV_TEXT.autoRead}
              checked={settings.autoRead}
              onChange={(v: boolean) => onSettings({ autoRead: v })}
            />
          )}
          <Button variant="ghost" className="story-menu__restart" onClick={restart}>
            <Icon name="refresh" size={16} />
            {STORY_TEXT.restartItem}
          </Button>
        </div>
      )}
      {asking && (
        <Dialog
          open
          role="alertdialog"
          title={STORY_TEXT.restartTitle}
          onClose={closeAsk}
          closeButton={false}
          footer={
            <>
              <Button variant="outline" onClick={closeAsk}>
                {STORY_TEXT.cancel}
              </Button>
              <Button
                onClick={() => {
                  setAsking(false);
                  onRestart();
                }}
              >
                {STORY_TEXT.restart}
              </Button>
            </>
          }
        >
          <p>{STORY_TEXT.restartBody}</p>
        </Dialog>
      )}
    </div>
  );
}
