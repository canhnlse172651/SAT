import {
  CITY_MESSAGE_MAX,
  CITY_TEXT,
  clampVisible,
  formatVnDate,
  formatVnTime,
  startOfVnDay,
  visibleLength,
} from '@sat/shared';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { Button, ConfirmDialog, Icon } from '../../components';
import { useCityStore } from './city-store';

/** The panels' fold button (AC-4.1, AC-7.9). */
const FOLD = 'Thu gọn';

/** The device clock (rate-limit countdowns, "today"); read outside render. */
const nowMs = () => Date.now();

/** "HH:mm", with "dd/MM" before today (VN time, AC-4.3). */
function messageTime(at: string, offset: number): string {
  const d = new Date(at);
  const today = startOfVnDay(new Date(nowMs() + offset));
  const time = formatVnTime(d);
  return d < today ? `${formatVnDate(d).slice(0, 5)} ${time}` : time;
}

/** One message input (REQ-5): 200 visible characters, counter, "Gửi" off when blank, Enter sends; text kept on failure. */
export function ChatInput({
  id,
  label,
  disabled,
  onSend,
  where,
  autoFocus,
}: {
  id: string;
  label: string;
  disabled: boolean;
  onSend: (text: string) => Promise<boolean>;
  where: 'channel' | 'chat';
  autoFocus?: boolean;
}) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const error = useCityStore((s) => (s.sendError?.where === where ? s.sendError : null));
  const clearSendError = useCityStore((s) => s.clearSendError);
  const [, setTick] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) input.current?.focus();
  }, [autoFocus]);

  // AC-5.4: the wait counts down and the line goes when sending works again
  useEffect(() => {
    if (!error?.until) return;
    const timer = window.setInterval(() => {
      if (Date.now() >= (error.until ?? 0)) clearSendError();
      else setTick((n) => n + 1);
    }, 250);
    return () => window.clearInterval(timer);
  }, [error, clearSendError]);

  const blank = text.trim().length === 0;
  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (blank || disabled || busy) return;
    setBusy(true);
    const ok = await onSend(text);
    setBusy(false);
    if (ok) setText('');
    input.current?.focus();
  };
  const line = error
    ? error.until
      ? CITY_TEXT.tooFast(Math.max(1, Math.ceil((error.until - nowMs()) / 1000)))
      : error.text
    : null;

  return (
    <form className="city-input" onSubmit={(e) => void submit(e)}>
      <div className="city-input__row">
        <input
          ref={input}
          id={id}
          className="city-input__field"
          type="text"
          aria-label={label}
          placeholder={CITY_TEXT.placeholder}
          value={text}
          autoComplete="off"
          onChange={(e) => setText(clampVisible(e.target.value, CITY_MESSAGE_MAX))}
        />
        <Button type="submit" size="sm" disabled={blank || disabled || busy}>
          {CITY_TEXT.send}
        </Button>
      </div>
      <div className="city-input__meta">
        {line ? (
          <p className="city-input__error" role="alert">
            {line}
          </p>
        ) : (
          <span />
        )}
        <span className="city-input__count" aria-live="off">
          {CITY_TEXT.counter(visibleLength(text))}
        </span>
      </div>
    </form>
  );
}

/** Keeps a message list at its end unless the HV scrolled up (AC-4.7); returns the "Có tin nhắn mới" state. */
function useStickyList(count: number, open: boolean) {
  const list = useRef<HTMLOListElement>(null);
  const atEnd = useRef(true);
  const [fresh, setFresh] = useState(false);
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    if (atEnd.current) el.scrollTop = el.scrollHeight;
    else setFresh(true);
  }, [count]);
  // a panel that opens from its round button shows the newest message (AC-4.11, AC-7.10)
  useLayoutEffect(() => {
    const el = list.current;
    if (!open || !el) return;
    el.scrollTop = el.scrollHeight;
    atEnd.current = true;
    setFresh(false);
  }, [open]);
  const onScroll = () => {
    const el = list.current;
    if (!el || el.clientHeight === 0) return;
    atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    if (atEnd.current) setFresh(false);
  };
  const toEnd = () => {
    const el = list.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    atEnd.current = true;
    setFresh(false);
  };
  return { list, onScroll, fresh, toEnd };
}

/** Focus a round chat button once it is back on screen (AC-4.12, AC-7.9). */
const focusChatIcon = (kind: 'channel' | 'chat') =>
  window.setTimeout(
    () => document.querySelector<HTMLButtonElement>(`[data-chat-icon="${kind}"]`)?.focus(),
    0,
  );

/**
 * A round chat button (V26-49, AC-4.1, AC-7.9): the speech-bubble icon, the name and its badge count read together
 * (AC-11.1), a tooltip on hover and keyboard focus, the badge hidden at 0 and "99+" from 100 (AC-4.6, AC-7.11).
 */
export function ChatIcon({
  kind,
  label,
  count,
  onOpen,
}: {
  kind: 'channel' | 'chat';
  label: string;
  count: number;
  onOpen: () => void;
}) {
  const shown = count > 99 ? CITY_TEXT.many : String(count);
  return (
    <button
      type="button"
      className={kind === 'chat' ? 'city-round city-round--chat' : 'city-round'}
      data-chat-icon={kind}
      aria-label={count > 0 ? `${label}, ${shown} tin nhắn mới` : label}
      aria-expanded="false"
      onClick={onOpen}
    >
      <Icon name="chat" size={22} />
      {count > 0 && (
        <span className="city-round__badge" aria-hidden="true">
          {shown}
        </span>
      )}
      <span className="city-round__tip" aria-hidden="true">
        {label}
      </span>
    </button>
  );
}

/** Folds a panel on Esc from inside it (not from a dialog it opened — AC-4.12, AC-7.9). */
const escapeFolds = (fold: () => void) => (e: KeyboardEvent<HTMLElement>) => {
  if (e.key !== 'Escape' || e.defaultPrevented) return;
  if (!e.currentTarget.contains(e.target as Node)) return;
  e.preventDefault();
  fold();
};

/** Moves the focus to a panel's title when it opens from its round button (AC-4.11, AC-7.10). */
function useTitleFocus(open: boolean, startOf: string | null = null) {
  const title = useRef<HTMLHeadingElement>(null);
  // the private chat's first opening is its start: the input keeps the focus (AC-7.1)
  const started = useRef<string | null>(null);
  useEffect(() => {
    if (!open) return;
    if (startOf !== null && started.current !== startOf) {
      started.current = startOf;
      return;
    }
    title.current?.focus();
  }, [open, startOf]);
  return title;
}

/**
 * "Kênh chung" (REQ-4): the panel, opened from its round button (V26-49). It stays mounted while folded so the text
 * being typed is kept (AC-4.12); the round button is drawn by the dock.
 */
export function ChannelPanel({
  canSend,
  onBlock,
}: {
  canSend: boolean;
  onBlock: (id: string, name: string) => void;
}) {
  const open = useCityStore((s) => s.channelOpen);
  const status = useCityStore((s) => s.channelStatus);
  const messages = useCityStore((s) => s.messages);
  const me = useCityStore((s) => s.me);
  const offset = useCityStore((s) => s.offset);
  const setOpen = useCityStore((s) => s.setChannelOpen);
  const send = useCityStore((s) => s.sendChannel);
  const load = useCityStore((s) => s.loadChannel);
  const setBlockedOpen = useCityStore((s) => s.setBlockedOpen);
  const { list, onScroll, fresh, toEnd } = useStickyList(messages.length, open);
  const title = useTitleFocus(open);
  const fold = () => {
    setOpen(false);
    focusChatIcon('channel');
  };

  return (
    <section
      className="city-panel city-panel--channel"
      aria-label={CITY_TEXT.channel}
      hidden={!open}
      onKeyDown={escapeFolds(fold)}
    >
      <header className="city-panel__head">
        <h2 ref={title} className="city-panel__title" tabIndex={-1}>
          {CITY_TEXT.channel}
        </h2>
        <Button size="sm" variant="ghost" onClick={() => setBlockedOpen(true)}>
          {CITY_TEXT.blockedList}
        </Button>
        <button
          type="button"
          className="city-panel__collapse"
          aria-expanded="true"
          aria-label={`${FOLD} ${CITY_TEXT.channel}`}
          title={FOLD}
          onClick={fold}
        >
          <Icon name="down" size={18} />
        </button>
      </header>
      <p className="city-panel__note">{CITY_TEXT.channelKept}</p>
      {status === 'error' ? (
        <p className="city-panel__state" role="alert">
          {CITY_TEXT.channelFailed}{' '}
          <Button size="sm" variant="outline" onClick={() => void load()}>
            {CITY_TEXT.retry}
          </Button>
        </p>
      ) : messages.length === 0 && status === 'ok' ? (
        <p className="city-panel__state">{CITY_TEXT.channelEmpty}</p>
      ) : null}
      <ol ref={list} className="city-messages" onScroll={onScroll} aria-label="Tin nhắn Kênh chung">
        {messages.map((m) => (
          <li
            key={m.id}
            className={m.userId === me ? 'city-message city-message--mine' : 'city-message'}
            data-message={m.id}
          >
            <span className="city-message__meta">
              {m.userId === me ? (
                <strong className="city-message__me">{CITY_TEXT.you}</strong>
              ) : (
                <button
                  type="button"
                  className="city-message__name"
                  title={`${CITY_TEXT.block} ${m.name}`}
                  onClick={() => onBlock(m.userId, m.name)}
                >
                  {m.name}
                </button>
              )}
              <time dateTime={m.at}>{messageTime(m.at, offset)}</time>
            </span>
            <span className="city-message__text">{m.text}</span>
          </li>
        ))}
      </ol>
      {fresh && (
        <button type="button" className="city-fresh" onClick={toEnd}>
          {CITY_TEXT.newMessages}
        </button>
      )}
      <ChatInput
        id="city-channel-input"
        label={`Tin nhắn ${CITY_TEXT.channel}`}
        where="channel"
        disabled={!canSend}
        onSend={send}
      />
    </section>
  );
}

/**
 * "Trò chuyện với {Tên}" (REQ-7): opens for both HVs when the chat starts (focus on the input, AC-7.1), folds to its
 * round button with "Thu gọn" / Esc and reopens from it (AC-7.9, AC-7.10) — mounted while folded (draft kept).
 */
export function PrivateChatPanel({
  canSend,
  onBlock,
}: {
  canSend: boolean;
  onBlock: (id: string, name: string) => void;
}) {
  const chat = useCityStore((s) => s.chat);
  const open = useCityStore((s) => s.chatOpen);
  const setOpen = useCityStore((s) => s.setChatOpen);
  const offset = useCityStore((s) => s.offset);
  const send = useCityStore((s) => s.sendChat);
  const end = useCityStore((s) => s.endChat);
  const close = useCityStore((s) => s.closeChat);
  const [confirm, setConfirm] = useState(false);
  const { list, onScroll, fresh, toEnd } = useStickyList(chat?.lines.length ?? 0, open);
  const title = useTitleFocus(open, chat?.id ?? null);
  if (!chat) return null;
  const name = CITY_TEXT.chatWith(chat.with.name);
  const fold = () => {
    setOpen(false);
    focusChatIcon('chat');
  };

  return (
    <section
      className="city-panel city-panel--chat"
      aria-label={name}
      data-chat={chat.with.id}
      hidden={!open}
      onKeyDown={escapeFolds(fold)}
    >
      <header className="city-panel__head">
        <h2 ref={title} className="city-panel__title" tabIndex={-1}>
          {name}
        </h2>
        {!chat.ended && (
          <Button size="sm" variant="ghost" onClick={() => onBlock(chat.with.id, chat.with.name)}>
            {CITY_TEXT.block}
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          onClick={() => (chat.ended ? close() : setConfirm(true))}
        >
          {chat.ended ? CITY_TEXT.close : CITY_TEXT.end}
        </Button>
        <button
          type="button"
          className="city-panel__collapse"
          aria-expanded="true"
          aria-label={`${FOLD} ${name}`}
          title={FOLD}
          onClick={fold}
        >
          <Icon name="down" size={18} />
        </button>
      </header>
      <p className="city-panel__note">{CITY_TEXT.notKept}</p>
      <ol ref={list} className="city-messages" onScroll={onScroll} aria-label={name}>
        {chat.lines.map((l) => (
          <li key={l.key} className={l.mine ? 'city-message city-message--mine' : 'city-message'}>
            <span className="city-message__meta">
              <strong>{l.name}</strong>
              <time dateTime={l.at}>{messageTime(l.at, offset)}</time>
            </span>
            <span className="city-message__text">{l.text}</span>
          </li>
        ))}
        {chat.ended && (
          <li className="city-message city-message--system">
            {CITY_TEXT.leftChat(chat.with.name)}
          </li>
        )}
      </ol>
      {fresh && (
        <button type="button" className="city-fresh" onClick={toEnd}>
          {CITY_TEXT.newMessages}
        </button>
      )}
      <ChatInput
        id="city-chat-input"
        label={name}
        where="chat"
        autoFocus
        disabled={!canSend || chat.ended}
        onSend={send}
      />
      <ConfirmDialog
        open={confirm}
        title={CITY_TEXT.end}
        message={CITY_TEXT.endConfirm(chat.with.name)}
        confirmLabel={CITY_TEXT.end}
        cancelLabel={CITY_TEXT.stay}
        tone="danger"
        onConfirm={() => {
          setConfirm(false);
          void end();
        }}
        onCancel={() => setConfirm(false)}
      />
    </section>
  );
}
