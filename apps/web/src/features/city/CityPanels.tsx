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
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { Button, ConfirmDialog, Icon } from '../../components';
import { avatarLetter, avatarTone } from './avatar';
import { useCityStore } from './city-store';

/** The panel's fold button (AC-4.12, AC-7.9, AC-13.1). */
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

/**
 * One message input (REQ-5, AC-13.7): a dark pill field, a round icon-only "Gửi" (paper plane) beside it, the counter
 * under it; 200 visible characters, "Gửi" off when blank, Enter sends; text kept on failure.
 */
export function ChatInput({
  id,
  label,
  disabled,
  onSend,
  where,
  autoFocus,
  closed,
}: {
  id: string;
  label: string;
  disabled: boolean;
  onSend: (text: string) => Promise<boolean>;
  where: 'channel' | 'chat';
  autoFocus?: boolean;
  /** The chat is over (the other left — AC-7.6): the field is off too. */
  closed?: boolean;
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
    if (blank || disabled || closed || busy) return;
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
          disabled={closed}
          onChange={(e) => setText(clampVisible(e.target.value, CITY_MESSAGE_MAX))}
        />
        <button
          type="submit"
          className="city-send"
          aria-label={CITY_TEXT.send}
          disabled={blank || disabled || closed || busy}
        >
          <Icon name="send" size={20} />
          <span className="city-tip" aria-hidden="true">
            {CITY_TEXT.send}
          </span>
        </button>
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
    // V26-99: an empty list has nothing to scroll — reading its height at S26's mount forced the page's first full
    // layout into that task (~250 ms on mid)
    if (!el || !count) return;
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

/** "Tùy chọn" (AC-13.1, AC-13.3) and the panel's name for screen readers. */
const OPTIONS = 'Tùy chọn';
const PANEL = 'Bảng chat';

type Tab = 'channel' | 'chat';

/** A letter avatar (AC-13.6): skipped by screen readers — the name is read. */
function Avatar({ id, name }: { id: string; name: string }) {
  return (
    <span
      className="city-avatar"
      aria-hidden="true"
      style={{ '--avatar': `var(--chat-avatar-${avatarTone(id)})` } as CSSProperties}
    >
      {avatarLetter(name)}
    </span>
  );
}

/**
 * One message of the chat panel (AC-13.4, AC-13.5): others on the left — avatar, "{Họ tên} · {giờ}" above a grey
 * bubble (in "Kênh chung" the name opens "Chặn", AC-8.3); own on the right — the time above a green bubble, "Bạn" read by
 * screen readers only.
 */
function Message({
  id,
  mine,
  userId,
  name,
  at,
  text,
  offset,
  onName,
}: {
  id?: string;
  mine: boolean;
  userId: string;
  name: string;
  at: string;
  text: string;
  offset: number;
  onName?: () => void;
}) {
  const time = <time dateTime={at}>{messageTime(at, offset)}</time>;
  if (mine)
    return (
      <li className="city-message city-message--mine" data-message={id}>
        <div className="city-message__body">
          <span className="city-message__meta">
            <span className="sr-only">{CITY_TEXT.you}</span>
            {time}
          </span>
          <span className="city-message__text">{text}</span>
        </div>
      </li>
    );
  return (
    <li className="city-message" data-message={id}>
      <Avatar id={userId} name={name} />
      <div className="city-message__body">
        <span className="city-message__meta">
          {onName ? (
            <button
              type="button"
              className="city-message__name"
              title={`${CITY_TEXT.block} ${name}`}
              onClick={onName}
            >
              {name}
            </button>
          ) : (
            <span className="city-message__name">{name}</span>
          )}
          <span aria-hidden="true">·</span>
          {time}
        </span>
        <span className="city-message__text">{text}</span>
      </div>
    </li>
  );
}

/** A tab of the chat panel (AC-13.1, AC-11.1): its full name and badge count are read; the tooltip shows the full name. */
function TabButton({
  kind,
  label,
  count,
  selected,
  onSelect,
}: {
  kind: Tab;
  label: string;
  count: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const shown = count > 99 ? CITY_TEXT.many : String(count);
  return (
    <button
      type="button"
      role="tab"
      id={`city-tab-${kind}`}
      data-tab={kind}
      className="city-tab"
      aria-selected={selected}
      aria-controls={`city-tabpanel-${kind}`}
      aria-label={count > 0 ? `${label}, ${shown} tin nhắn mới` : label}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
    >
      <span className="city-tab__name">{label}</span>
      {count > 0 && (
        <span className="city-tab__badge" aria-hidden="true">
          {shown}
        </span>
      )}
      <span className="city-tip" aria-hidden="true">
        {label}
      </span>
    </button>
  );
}

/** The "Kênh chung" tab's content (REQ-4): note line, messages, input — mounted while hidden (draft kept). */
function ChannelBody({
  shown,
  canSend,
  onBlock,
}: {
  shown: boolean;
  canSend: boolean;
  onBlock: (id: string, name: string) => void;
}) {
  const status = useCityStore((s) => s.channelStatus);
  const messages = useCityStore((s) => s.messages);
  const me = useCityStore((s) => s.me);
  const offset = useCityStore((s) => s.offset);
  const send = useCityStore((s) => s.sendChannel);
  const load = useCityStore((s) => s.loadChannel);
  const { list, onScroll, fresh, toEnd } = useStickyList(messages.length, shown);
  return (
    <div
      role="tabpanel"
      id="city-tabpanel-channel"
      aria-labelledby="city-tab-channel"
      className="city-tabpanel city-panel--channel"
      hidden={!shown}
    >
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
          <Message
            key={m.id}
            id={m.id}
            mine={m.userId === me}
            userId={m.userId}
            name={m.name}
            at={m.at}
            text={m.text}
            offset={offset}
            onName={() => onBlock(m.userId, m.name)}
          />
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
    </div>
  );
}

/**
 * The "Trò chuyện với {Tên}" tab's content (REQ-7): the input takes the focus when the chat starts (AC-7.1); after the
 * other left, "{Tên} đã rời cuộc trò chuyện." with "Đóng" right under it, the input off (AC-7.6).
 */
function ChatBody({ shown, canSend }: { shown: boolean; canSend: boolean }) {
  const chat = useCityStore((s) => s.chat);
  const offset = useCityStore((s) => s.offset);
  const send = useCityStore((s) => s.sendChat);
  const close = useCityStore((s) => s.closeChat);
  const { list, onScroll, fresh, toEnd } = useStickyList(chat?.lines.length ?? 0, shown);
  if (!chat) return null;
  const name = CITY_TEXT.chatWith(chat.with.name);
  return (
    <div
      role="tabpanel"
      id="city-tabpanel-chat"
      aria-labelledby="city-tab-chat"
      className="city-tabpanel city-panel--chat"
      data-chat={chat.with.id}
      hidden={!shown}
    >
      <p className="city-panel__note">{CITY_TEXT.notKept}</p>
      <ol ref={list} className="city-messages" onScroll={onScroll} aria-label={name}>
        {chat.lines.map((l) => (
          <Message
            key={l.key}
            mine={l.mine}
            userId={l.from}
            name={chat.with.name}
            at={l.at}
            text={l.text}
            offset={offset}
          />
        ))}
        {chat.ended && (
          <li className="city-message city-message--system">
            {CITY_TEXT.leftChat(chat.with.name)}
            <Button size="sm" variant="outline" onClick={close}>
              {CITY_TEXT.close}
            </Button>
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
        disabled={!canSend}
        closed={chat.ended}
        onSend={send}
      />
    </div>
  );
}

/** Swallows the click that follows a press which only closed the "Tùy chọn" menu (AC-13.3). */
function swallowNextClick() {
  const stop = (e: Event) => {
    e.stopPropagation();
    e.preventDefault();
    done();
  };
  const done = () => {
    window.removeEventListener('click', stop, true);
    window.clearTimeout(timer);
  };
  const timer = window.setTimeout(done, 700);
  window.addEventListener('click', stop, true);
}

/**
 * The chat panel (V26-51, REQ-13): one panel with a tab bar — "Kênh chung" and, while a private chat exists, "Trò chuyện
 * với {Tên}" — round "Tùy chọn" and "Thu gọn" buttons, the selected tab's content (both stay mounted, drafts kept). The
 * selected tab is the store's `channelOpen` / `chatOpen`; folded = neither. Opening from a round button or switching
 * tabs puts the focus on the selected tab (AC-4.11, AC-7.10, AC-13.2); the start of a private chat puts it in its input
 * (AC-7.1). "Thu gọn" / Esc fold to the round buttons (AC-4.12, AC-7.9); Esc in the menu only closes the menu.
 */
export function ChatPanel({
  canSend,
  onBlock,
}: {
  canSend: boolean;
  onBlock: (id: string, name: string) => void;
}) {
  const channelOpen = useCityStore((s) => s.channelOpen);
  const chatOpen = useCityStore((s) => s.chatOpen);
  const chat = useCityStore((s) => s.chat);
  const unread = useCityStore((s) => s.unread);
  const chatUnread = useCityStore((s) => s.chatUnread);
  const setChannelOpen = useCityStore((s) => s.setChannelOpen);
  const setChatOpen = useCityStore((s) => s.setChatOpen);
  const setBlockedOpen = useCityStore((s) => s.setBlockedOpen);
  const end = useCityStore((s) => s.endChat);
  const tab: Tab | null = channelOpen ? 'channel' : chatOpen && chat ? 'chat' : null;
  const chatId = chat?.id ?? null;
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const tabs = useRef<HTMLDivElement>(null);
  const optionsButton = useRef<HTMLButtonElement>(null);
  const menuList = useRef<HTMLUListElement>(null);

  // the focus follows the selected tab, except at the start of a private chat (its input has it)
  const shownTab = useRef<Tab | null>(tab);
  const started = useRef<string | null>(null);
  useEffect(() => {
    if (tab === shownTab.current) return;
    shownTab.current = tab;
    setMenu(false);
    if (!tab) return;
    if (tab === 'chat' && chatId && started.current !== chatId) {
      started.current = chatId;
      return;
    }
    tabs.current?.querySelector<HTMLButtonElement>(`[data-tab="${tab}"]`)?.focus();
  }, [tab, chatId]);

  // the menu: focus on its first item; a press outside only closes it (AC-13.3)
  useEffect(() => {
    if (!menu) return;
    menuList.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (!t || menuList.current?.contains(t) || optionsButton.current?.contains(t)) return;
      e.stopPropagation();
      e.preventDefault();
      swallowNextClick();
      setMenu(false);
    };
    window.addEventListener('pointerdown', onDown, true);
    return () => window.removeEventListener('pointerdown', onDown, true);
  }, [menu]);

  const select = (t: Tab) => (t === 'channel' ? setChannelOpen(true) : setChatOpen(true));
  const fold = () => {
    setMenu(false);
    if (tab === 'chat') setChatOpen(false);
    else setChannelOpen(false);
    if (tab) focusChatIcon(tab);
  };
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const order: Tab[] = chat ? ['channel', 'chat'] : ['channel'];
    const at = tab ? order.indexOf(tab) : 0;
    const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    let next: number;
    if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = order.length - 1;
    else if (step[e.key] !== undefined)
      next = (at + (step[e.key] ?? 0) + order.length) % order.length;
    else return;
    e.preventDefault();
    const t = order[next];
    if (t && t !== tab) select(t);
  };
  const items =
    tab === 'chat' && chat
      ? [
          { label: CITY_TEXT.block, act: () => onBlock(chat.with.id, chat.with.name) },
          ...(chat.ended ? [] : [{ label: CITY_TEXT.end, act: () => setConfirm(true) }]),
        ]
      : [{ label: CITY_TEXT.blockedList, act: () => setBlockedOpen(true) }];
  const onMenuKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const all = [
      ...(menuList.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []),
    ];
    const now = all.indexOf(document.activeElement as HTMLButtonElement);
    const go = (i: number) => {
      e.preventDefault();
      all[(i + all.length) % all.length]?.focus();
    };
    if (e.key === 'ArrowDown') go(now + 1);
    else if (e.key === 'ArrowUp') go(now - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(all.length - 1);
    else if (e.key === 'Escape') {
      e.preventDefault();
      setMenu(false);
      optionsButton.current?.focus();
    } else if (e.key === 'Tab') setMenu(false);
  };

  return (
    <section
      className="city-panel"
      aria-label={PANEL}
      data-tab={tab ?? undefined}
      hidden={!tab}
      onKeyDown={escapeFolds(fold)}
    >
      <header className="city-panel__head">
        <div
          ref={tabs}
          className="city-tabs"
          role="tablist"
          aria-label={PANEL}
          onKeyDown={onTabKey}
        >
          <TabButton
            kind="channel"
            label={CITY_TEXT.channel}
            count={tab === 'channel' ? 0 : unread}
            selected={tab === 'channel'}
            onSelect={() => select('channel')}
          />
          {chat && (
            <TabButton
              kind="chat"
              label={CITY_TEXT.chatWith(chat.with.name)}
              count={tab === 'chat' ? 0 : chatUnread}
              selected={tab === 'chat'}
              onSelect={() => select('chat')}
            />
          )}
        </div>
        <div className="city-options">
          <button
            ref={optionsButton}
            type="button"
            className="city-tool"
            aria-label={OPTIONS}
            aria-haspopup="menu"
            aria-expanded={menu}
            aria-controls={menu ? 'city-options-menu' : undefined}
            onClick={() => setMenu((m) => !m)}
          >
            <Icon name="more" size={22} />
            <span className="city-tip" aria-hidden="true">
              {OPTIONS}
            </span>
          </button>
          {menu && (
            <ul
              ref={menuList}
              id="city-options-menu"
              className="city-menu"
              role="menu"
              aria-label={OPTIONS}
              onKeyDown={onMenuKey}
            >
              {items.map((it) => (
                <li key={it.label} role="none">
                  <button
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    className="city-menu__item"
                    onClick={() => {
                      setMenu(false);
                      it.act();
                    }}
                  >
                    {it.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button type="button" className="city-tool" aria-label={FOLD} onClick={fold}>
          <Icon name="down" size={22} />
          <span className="city-tip" aria-hidden="true">
            {FOLD}
          </span>
        </button>
      </header>
      <ChannelBody shown={tab === 'channel'} canSend={canSend} onBlock={onBlock} />
      <ChatBody shown={tab === 'chat'} canSend={canSend} />
      {chat && (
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
      )}
    </section>
  );
}
