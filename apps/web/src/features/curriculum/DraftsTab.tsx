import {
  type Item,
  type Lesson,
  SECTIONS,
  SECTION_TITLES,
  formatVnDateTime,
  itemNotReadyReason,
} from '@sat/shared';
import type { ReactNode } from 'react';
import { Button, Icon } from '../../components';
import { type WorkingCopy, workingItem } from './lesson-editor-store';

export interface DraftsTabProps {
  lesson: Lesson;
  drafts: Record<string, WorkingCopy>;
  busy: boolean;
  /** "Xuất bản bài…" / "Xuất bản… ({k} Nháp)" of the T07 header (AC-21.5); null when there is nothing to publish. */
  publishLabel: string | null;
  onPublishLesson: () => void;
  /** "Sửa": the item's editor in the item dialog (AC-20.2); `opener` gets the focus back (AC-20.5). */
  onEdit: (item: Item, opener: HTMLElement) => void;
  onPublish: (item: Item) => void;
  onDelete: (item: Item) => void;
  /** The item's last save outcome as shown on its editor (refusal, issue list, conflict, failure — AC-21.3). */
  noticeOf: (item: Item) => ReactNode;
}

const POSITION = { lesson: 'Bước', exercise: 'Bộ' } as const;

/**
 * 002 REQ-21 — T07 tab "Nháp": every Nháp step and set of the Bài, by section in section order, with readiness judged on
 * what the editor shows (unsaved edits included) and the item's own actions. A row is the same item as in its own tab.
 */
export function DraftsTab(props: DraftsTabProps) {
  const { lesson, drafts, busy } = props;
  const total = lesson.items.filter((i) => i.status === 'draft').length;
  return (
    <div className="cur-editor">
      <div className="cur-rv-bar" role="toolbar" aria-label="Mục Nháp">
        <strong>Nháp</strong>
        <span className="small muted">{total} mục Nháp</span>
        <span className="grow" />
        {props.publishLabel && (
          <Button onClick={props.onPublishLesson}>
            <Icon name="check" size={18} />
            {props.publishLabel}
          </Button>
        )}
      </div>
      {total === 0 ? (
        <p className="muted cur-editor__empty">Bài không có mục Nháp nào.</p>
      ) : (
        SECTIONS.map((section) => {
          const all = lesson.items.filter((i) => i.section === section);
          const list = all.filter((i) => i.status === 'draft');
          if (!list.length) return null;
          const headingId = `drafts-${section}`;
          return (
            <section key={section} className="cur-drafts" aria-labelledby={headingId}>
              <h2 id={headingId} className="cur-drafts__head">
                {SECTION_TITLES[section]}
              </h2>
              <ul className="cur-drafts__list">
                {list.map((item) => {
                  const w = workingItem(item, drafts);
                  const name = w.title.trim() || 'Chưa có tên';
                  const label = `${POSITION[section]} ${all.indexOf(item) + 1} · ${name}`;
                  const reason = itemNotReadyReason(section, w.title, w.content);
                  const notice = props.noticeOf(item);
                  return (
                    <li key={item.id} className="cur-draft" aria-label={label}>
                      <div className="cur-draft__main">
                        <span className="cur-draft__name">{label}</span>
                        <span className="cur-draft__meta">
                          <span className="small muted">
                            Lưu lúc {formatVnDateTime(new Date(item.updatedAt))}
                          </span>
                          {drafts[item.id] && <span className="chip chip--danger">Chưa lưu</span>}
                          {reason ? (
                            <span className="chip chip--pending">Chưa sẵn sàng: {reason}</span>
                          ) : (
                            <span className="chip chip--done">Sẵn sàng xuất bản</span>
                          )}
                        </span>
                      </div>
                      <div className="cur-draft__actions">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => props.onEdit(item, e.currentTarget)}
                        >
                          <Icon name="pen" size={15} />
                          Sửa
                        </Button>
                        <Button size="sm" onClick={() => props.onPublish(item)} disabled={busy}>
                          <Icon name="check" size={15} />
                          Xuất bản
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="cur-danger"
                          onClick={() => props.onDelete(item)}
                          disabled={busy}
                        >
                          <Icon name="trash" size={15} />
                          Xóa
                        </Button>
                      </div>
                      {notice && <div className="cur-draft__notice">{notice}</div>}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
