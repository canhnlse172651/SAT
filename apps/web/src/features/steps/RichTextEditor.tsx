import {
  STEP_LIMITS,
  TEXT_COLORS,
  formatNumber,
  richTextLength,
  sanitizeRichText,
} from '@sat/shared';
import { type ClipboardEvent, type RefObject, useEffect, useId, useRef, useState } from 'react';
import { Button, Icon } from '../../components';
import './rich-text.css';

export interface RichTextEditorProps {
  label: string;
  value: string;
  onChange: (html: string) => void;
  /** Max characters of text (20 000 for the text block, 5 000 for a grammar explanation). */
  max: number;
  error?: string | undefined;
  minRows?: number;
}

/**
 * Runs a formatting command on the current selection (execCommand is the only cross-browser rich-text primitive). Tags,
 * not CSS: bold / italic / underline become `<b>` / `<i>` / `<u>` and a colour `<font color>`, which the sanitiser keeps.
 */
const exec = (command: string, value?: string) => {
  document.execCommand('styleWithCSS', false, 'false');
  document.execCommand(command, false, value);
};

/**
 * Enter starts a plain line: the browser carries bold / italic / underline / colour of the line above into the new empty
 * line (as tags and as its typing style); both are dropped by emptying the line and placing the caret again.
 */
function plainNewLine(root: HTMLElement) {
  const sel = window.getSelection();
  const node = sel?.anchorNode;
  if (!sel || !sel.isCollapsed || !node || node === root || !root.contains(node)) return;
  let line: Node | null = node;
  while (line && line.parentNode !== root && !(line instanceof HTMLLIElement))
    line = line.parentNode;
  if (!(line instanceof HTMLElement) || line.textContent !== '') return;
  line.innerHTML = '<br>';
  const caret = document.createRange();
  caret.setStart(line, 0);
  caret.collapse(true);
  sel.removeAllRanges();
  sel.addRange(caret);
}

/** The table cell holding the caret inside `root`, or null. */
function caretCell(root: HTMLElement | null): HTMLTableCellElement | null {
  const node = window.getSelection()?.anchorNode;
  if (!root || !node || !root.contains(node)) return null;
  const cell = (node instanceof Element ? node : node.parentElement)?.closest('td, th');
  return cell instanceof HTMLTableCellElement && root.contains(cell) ? cell : null;
}

/** Rows and columns of the table around a cell. */
const tableSize = (cell: HTMLTableCellElement) => {
  const rows = [...(cell.closest('table')?.rows ?? [])];
  return { rows: rows.length, cols: Math.max(0, ...rows.map((r) => r.cells.length)) };
};

/**
 * A table of rows of cell markup, in the one shape the sanitiser keeps (AC-3.5): the first row is the header row, short
 * rows are padded, an empty cell holds a line break so the caret can go in.
 */
function tableMarkup(rows: readonly (readonly string[])[]): string {
  const cols = Math.max(1, ...rows.map((r) => r.length));
  const line = (cells: readonly string[], t: 'th' | 'td') =>
    `<tr>${Array.from({ length: cols }, (_, i) => `<${t}>${cells[i] || '<br>'}</${t}>`).join('')}</tr>`;
  const [head = [], ...rest] = rows;
  const body = rest.length ? `<tbody>${rest.map((r) => line(r, 'td')).join('')}</tbody>` : '';
  return `<table><thead>${line(head, 'th')}</thead>${body}</table>`;
}

/** Puts the caret at the start of `el`. */
function caretAt(el: Node | null | undefined) {
  const sel = window.getSelection();
  if (!el || !sel) return;
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

/** A change of the table around the caret: the new rows and the cell for the caret, or null to remove the table. */
type TableChange = (
  rows: string[][],
  at: { row: number; col: number; cols: number },
) => { rows: string[][]; row: number; col: number } | null;

const TABLE_TOOLS: { name: string; change: TableChange }[] = [
  {
    name: 'Thêm hàng',
    change: (rows, { row, col, cols }) => ({
      rows: [...rows.slice(0, row + 1), Array<string>(cols).fill(''), ...rows.slice(row + 1)],
      row: row + 1,
      col,
    }),
  },
  {
    name: 'Thêm cột',
    change: (rows, { row, col }) => ({
      rows: rows.map((r) => [...r.slice(0, col + 1), '', ...r.slice(col + 1)]),
      row,
      col: col + 1,
    }),
  },
  {
    name: 'Xóa hàng',
    change: (rows, { row, col }) =>
      rows.length <= 1
        ? null
        : { rows: rows.filter((_, i) => i !== row), row: Math.min(row, rows.length - 2), col },
  },
  {
    name: 'Xóa cột',
    change: (rows, { row, col, cols }) =>
      cols <= 1
        ? null
        : {
            rows: rows.map((r) => r.filter((_, i) => i !== col)),
            row,
            col: Math.min(col, cols - 2),
          },
  },
  { name: 'Xóa bảng', change: () => null },
];

/**
 * True once the element comes within 800 px of the screen (then stays true). A Bài of 30 steps has hundreds of text
 * editors: their toolbars are built only when needed (NFR-3). Without IntersectionObserver everything is built at once.
 */
function useNearScreen(el: RefObject<HTMLElement | null>): [boolean, () => void] {
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const target = el.current;
    if (near || !target) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true);
      },
      { rootMargin: '800px 0px' },
    );
    io.observe(target);
    return () => io.disconnect();
  }, [el, near]);
  return [near, () => setNear(true)];
}

/**
 * Text with the allowed formats of AC-3.5 (bold, italic, underline, two heading levels, bullet / numbered lists, 8
 * colours, http(s) links, simple tables). Pasted content keeps only these (AC-3.7); every change is sanitised before it
 * is stored.
 */
export function RichTextEditor({
  label,
  value,
  onChange,
  max,
  error,
  minRows = 3,
}: RichTextEditorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [linkOpen, setLinkOpen] = useState(false);
  const [link, setLink] = useState('https://');
  const [linkError, setLinkError] = useState<string | null>(null);
  const saved = useRef<Range | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [toolbar, showToolbar] = useNearScreen(box);
  /** Size of the table holding the caret (its tools are shown), or null. */
  const [table, setTable] = useState<{ rows: number; cols: number } | null>(null);

  const track = () => {
    const cell = caretCell(ref.current);
    const next = cell ? tableSize(cell) : null;
    setTable((t) => (t?.rows === next?.rows && t?.cols === next?.cols ? t : next));
  };

  // The DOM is the editor's own state while it has focus; outside changes (reload, overwrite) are written in.
  useEffect(() => {
    const el = ref.current;
    if (el && document.activeElement !== el && sanitizeRichText(el.innerHTML) !== value) {
      el.innerHTML = value;
    }
  }, [value]);

  const emit = () => {
    const el = ref.current;
    if (el) onChange(sanitizeRichText(el.innerHTML));
  };

  const run = (command: string, arg?: string) => {
    ref.current?.focus();
    exec(command, arg);
    emit();
  };

  const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const html = e.clipboardData.getData('text/html');
    const text = e.clipboardData.getData('text/plain');
    const clean = html
      ? sanitizeRichText(html)
      : sanitizeRichText(text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>'));
    document.execCommand('insertHTML', false, clean);
    emit();
  };

  /** "Chèn bảng" (AC-3.5): 2 rows × 2 columns, the first being the header row, and a line to go on below it. */
  const insertTable = () => {
    const before = new Set(ref.current?.querySelectorAll('table'));
    run(
      'insertHTML',
      `${tableMarkup([
        ['', ''],
        ['', ''],
      ])}<p><br></p>`,
    );
    const made = [...(ref.current?.querySelectorAll('table') ?? [])].find((t) => !before.has(t));
    caretAt(made?.querySelector('th'));
    track();
  };

  /** A row / column tool on the table around the caret (AC-3.5). */
  const editTable = (change: TableChange) => {
    const cell = caretCell(ref.current);
    const el = cell?.closest('table');
    const tr = cell?.parentElement;
    if (!cell || !el || !(tr instanceof HTMLTableRowElement)) return;
    const rows = [...el.rows].map((r) => [...r.cells].map((c) => c.innerHTML));
    const cols = Math.max(...rows.map((r) => r.length));
    const next = change(rows, { row: tr.rowIndex, col: cell.cellIndex, cols });
    if (next) {
      const holder = document.createElement('div');
      holder.innerHTML = tableMarkup(next.rows);
      const made = holder.firstElementChild;
      if (!(made instanceof HTMLTableElement)) return;
      el.replaceWith(made);
      caretAt(made.rows[next.row]?.cells[next.col]);
    } else {
      let after = el.nextSibling;
      if (!after) {
        after = document.createElement('p');
        (after as HTMLElement).innerHTML = '<br>';
        el.after(after);
      }
      el.remove();
      caretAt(after);
    }
    emit();
    track();
  };

  const rememberSelection = () => {
    const sel = window.getSelection();
    saved.current = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
  };

  const addLink = () => {
    const url = link.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) {
      setLinkError('Liên kết phải bắt đầu bằng http:// hoặc https://');
      return;
    }
    ref.current?.focus();
    const sel = window.getSelection();
    if (saved.current && sel) {
      sel.removeAllRanges();
      sel.addRange(saved.current);
    }
    if (sel && sel.isCollapsed)
      document.execCommand('insertHTML', false, `<a href="${url}">${url}</a>`);
    else exec('createLink', url);
    emit();
    setLinkOpen(false);
    setLinkError(null);
    setLink('https://');
  };

  const length = richTextLength(value);
  const tool = (name: string, command: string, arg: string | undefined, content: string) => (
    <button
      type="button"
      className="st-rte__btn"
      aria-label={name}
      title={name}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => run(command, arg)}
    >
      {content}
    </button>
  );

  return (
    <div className="field">
      <div className="field__head">
        <span className="field__label" id={`${id}-label`}>
          {label}
        </span>
        <span className={length > max ? 'small st-over' : 'small muted'}>
          {formatNumber(length)}/{formatNumber(max)}
        </span>
      </div>
      <div
        ref={box}
        className="st-rte"
        role="group"
        aria-labelledby={`${id}-label`}
        onFocus={showToolbar}
      >
        {!toolbar && <div className="st-rte__bar st-rte__bar--later" aria-hidden="true" />}
        {toolbar && (
          <div
            className="st-rte__bar"
            role="toolbar"
            aria-label={`Định dạng ${label.toLowerCase()}`}
          >
            {tool('Đậm', 'bold', undefined, 'B')}
            {tool('Nghiêng', 'italic', undefined, 'I')}
            {tool('Gạch chân', 'underline', undefined, 'U')}
            {tool('Tiêu đề 1', 'formatBlock', 'H3', 'H1')}
            {tool('Tiêu đề 2', 'formatBlock', 'H4', 'H2')}
            {tool('Đoạn thường', 'formatBlock', 'P', '¶')}
            {tool('Danh sách gạch đầu dòng', 'insertUnorderedList', undefined, '•')}
            {tool('Danh sách đánh số', 'insertOrderedList', undefined, '1.')}
            <span className="st-rte__colors" role="group" aria-label="Màu chữ">
              {TEXT_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  className="st-rte__color"
                  aria-label={`Màu chữ: ${c.name}`}
                  title={c.name}
                  style={{ background: c.value }}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => run('foreColor', c.value)}
                />
              ))}
            </span>
            <button
              type="button"
              className="st-rte__btn"
              aria-label="Chèn liên kết"
              aria-expanded={linkOpen}
              onMouseDown={(e) => {
                e.preventDefault();
                rememberSelection();
              }}
              onClick={() => setLinkOpen((v) => !v)}
            >
              <Icon name="fwd" size={14} />
            </button>
            <button
              type="button"
              className="st-rte__btn st-rte__btn--text"
              disabled={!!table}
              onMouseDown={(e) => e.preventDefault()}
              onClick={insertTable}
            >
              Chèn bảng
            </button>
            {table && (
              <span className="st-rte__table" role="group" aria-label="Bảng">
                {TABLE_TOOLS.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    className="st-rte__btn st-rte__btn--text"
                    disabled={
                      (t.name === 'Thêm hàng' && table.rows >= STEP_LIMITS.tableRowsMax) ||
                      (t.name === 'Thêm cột' && table.cols >= STEP_LIMITS.tableColsMax)
                    }
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => editTable(t.change)}
                  >
                    {t.name}
                  </button>
                ))}
              </span>
            )}
          </div>
        )}
        {linkOpen && (
          <div className="st-rte__link">
            <input
              className="input"
              aria-label="Địa chỉ liên kết"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addLink();
                }
              }}
            />
            <Button size="sm" variant="outline" onClick={addLink}>
              Chèn
            </Button>
            {linkError && <span className="field__error">{linkError}</span>}
          </div>
        )}
        <div
          ref={ref}
          className="st-rte__area st-richtext"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          aria-invalid={error ? true : undefined}
          style={{ minHeight: `${minRows * 1.6}em` }}
          onInput={(e) => {
            const el = ref.current;
            if (el && (e.nativeEvent as InputEvent).inputType === 'insertParagraph')
              plainNewLine(el);
            emit();
            track();
          }}
          onFocus={track}
          onKeyUp={track}
          onMouseUp={track}
          onBlur={emit}
          onPaste={onPaste}
        />
      </div>
      {error && (
        <p className="field__error">
          <Icon name="alert" size={14} />
          {error}
        </p>
      )}
    </div>
  );
}
