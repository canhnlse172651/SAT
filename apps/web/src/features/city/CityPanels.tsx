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
  onEscape,
  where,
  autoFocus,
}: {
  id: string;
  label: string;
  disabled: boolean;
  onSend: (text: string) => Promise<boolean>;
  onEscape?: () => void;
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
          onKeyDown={(e: KeyboardEvent) => {
            if (e.key === 'Escape' && onEscape) {
              e.preventDefault();
              onEscape();
            }
          }}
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
function useStickyList(count: number) {
  const list = useRef<HTMLOListElement>(null);
  const atEnd = useRef(true);
  const [fresh, setFresh] = useState(false);
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    if (atEnd.current) el.scrollTop = el.scrollHeight;
    else setFresh(true);
  }, [count]);
  const onScroll = () => {
    const el = list.current;
    if (!el) return;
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

/** "Kênh chung" (REQ-4): collapsed to a button with the unread count, or the panel. */
export function ChannelPanel({
  canSend,
  onBlock,
}: {
  canSend: boolean;
  onBlock: (id: string, name: string) => void;
}) {
  const open = useCityStore((s) => s.channelOpen);
  const unread = useCityStore((s) => s.unread);
  const status = useCityStore((s) => s.channelStatus);
  const messages = useCityStore((s) => s.messages);
  const me = useCityStore((s) => s.me);
  const offset = useCityStore((s) => s.offset);
  const setOpen = useCityStore((s) => s.setChannelOpen);
  const send = useCityStore((s) => s.sendChannel);
  const load = useCityStore((s) => s.loadChannel);
  const setBlockedOpen = useCityStore((s) => s.setBlockedOpen);
  const { list, onScroll, fresh, toEnd } = useStickyList(messages.length + (open ? 1 : 0));
  const toggle = useRef<HTMLButtonElement>(null);

  const remember = (value: boolean) => {
    setOpen(value);
    try {
      localStorage.setItem('sat.city.channel', value ? 'open' : 'closed');
    } catch {
      // per-device preference only
    }
  };

  if (!open)
    return (
      <button
        ref={toggle}
        type="button"
        className="city-channel-toggle"
        aria-expanded="false"
        onClick={() => remember(true)}
      >
        {/* the face: the label on its own frosted backing inside the glass rim (V26-48 AC-12.2) */}
        <span className="city-channel-toggle__face">
          <Icon name="mail" size={18} />
          {CITY_TEXT.channel}
          {unread > 0 && (
            <span className="city-badge" aria-label={`${unread} tin nhắn mới`}>
              {unread > 99 ? CITY_TEXT.many : unread}
            </span>
          )}
        </span>
      </button>
    );

  return (
    <section className="city-panel city-panel--channel" aria-label={CITY_TEXT.channel}>
      <header className="city-panel__head">
        <h2 className="city-panel__title">{CITY_TEXT.channel}</h2>
        <Button size="sm" variant="ghost" onClick={() => setBlockedOpen(true)}>
          {CITY_TEXT.blockedList}
        </Button>
        <button
          type="button"
          className="city-panel__collapse"
          aria-expanded="true"
          aria-label={`Thu gọn ${CITY_TEXT.channel}`}
          title="Thu gọn"
          onClick={() => remember(false)}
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
          <li key={m.id} className="city-message" data-message={m.id}>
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
        onEscape={() => {
          remember(false);
          window.setTimeout(
            () => document.querySelector<HTMLButtonElement>('.city-channel-toggle')?.focus(),
            0,
          );
        }}
      />
    </section>
  );
}

/** "Trò chuyện với {Tên}" (REQ-7). */
export function PrivateChatPanel({
  canSend,
  minimised,
  collapsible,
  onToggle,
  onBlock,
}: {
  canSend: boolean;
  /** Phones: the panel folds so 'Kênh chung' can open (one panel expanded at a time, NFR-9). */
  collapsible: boolean;
  /** Phones: only one panel expanded at a time (NFR-9). */
  minimised: boolean;
  onToggle: () => void;
  onBlock: (id: string, name: string) => void;
}) {
  const chat = useCityStore((s) => s.chat);
  const offset = useCityStore((s) => s.offset);
  const send = useCityStore((s) => s.sendChat);
  const end = useCityStore((s) => s.endChat);
  const close = useCityStore((s) => s.closeChat);
  const [confirm, setConfirm] = useState(false);
  const { list, onScroll, fresh, toEnd } = useStickyList(chat?.lines.length ?? 0);
  if (!chat) return null;
  const title = CITY_TEXT.chatWith(chat.with.name);

  if (minimised)
    return (
      <button
        type="button"
        className="city-channel-toggle city-channel-toggle--chat"
        onClick={onToggle}
      >
        <span className="city-channel-toggle__face">
          <Icon name="send" size={18} />
          {title}
        </span>
      </button>
    );

  return (
    <section className="city-panel city-panel--chat" aria-label={title} data-chat={chat.with.id}>
      <header className="city-panel__head">
        <h2 className="city-panel__title">{title}</h2>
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
        {collapsible && (
          <button
            type="button"
            className="city-panel__collapse"
            aria-expanded="true"
            aria-label={`Thu gọn ${title}`}
            title="Thu gọn"
            onClick={onToggle}
          >
            <Icon name="down" size={18} />
          </button>
        )}
      </header>
      <p className="city-panel__note">{CITY_TEXT.notKept}</p>
      <ol ref={list} className="city-messages" onScroll={onScroll} aria-label={title}>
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
        label={title}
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
