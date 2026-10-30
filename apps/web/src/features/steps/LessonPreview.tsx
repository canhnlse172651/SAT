import { type BlockOf, type Item } from '@sat/shared';
import { useMemo, useState } from 'react';
import { Button, Dialog, Icon } from '../../components';
import { Flashcards } from './Flashcards';
import { LessonPage, type LessonLayout, type LessonPageStep } from './LessonPage';
import { stepOf } from './step-content';
import { useStepEditorStore } from './step-editor-store';

const NO_MARKS = {};

/**
 * AC-7.6: the Bài học section as the HV sees it, inside a GV preview (T21; T20 of 010) — the S03 lesson page itself (same
 * component), its table of contents ("Web" = sidebar, "Mobile" = button + sheet inside the phone frame), flashcards whose
 * marks are not saved, no edit button nor "AI tạo", "Luyện tập" and "Về trang bài" disabled, draft steps banded and tagged.
 */
export function LessonPreview({
  title,
  items,
  layout,
  sheetContainer,
}: {
  title: string;
  /** The steps the preview shows, in section order. */
  items: readonly Item[];
  layout: LessonLayout;
  sheetContainer?: HTMLElement | null;
}) {
  const [deck, setDeck] = useState<BlockOf<'deck'> | null>(null);
  const practiceOf = useStepEditorStore((s) => s.info?.practice);
  const steps = useMemo<LessonPageStep[]>(
    () =>
      items.map((item) => {
        const content = stepOf(item.content);
        return {
          id: item.id,
          title: item.title,
          goal: content.goal,
          blocks: content.blocks,
          draft: item.status === 'draft',
        };
      }),
    [items],
  );

  return (
    <>
      <LessonPage
        title={title}
        titleTag="p"
        steps={steps}
        layout={layout}
        sheetContainer={sheetContainer ?? null}
        marksOf={() => NO_MARKS}
        onOpenDeck={(stepId, deckId) => {
          const block = steps
            .find((s) => s.id === stepId)
            ?.blocks.find((b) => b.type === 'deck' && b.id === deckId);
          if (block?.type === 'deck') setDeck(block);
        }}
        renderStepEnd={(step) => {
          const sets = (practiceOf?.[step.id] ?? []).filter((s) => s.status === 'published');
          if (!sets.length) return null;
          return (
            <div className="sv-practice">
              {sets.map((s) => (
                <Button key={s.id} block variant="outline" disabled>
                  <Icon name="pen" size={18} />
                  Luyện tập: {s.title}
                </Button>
              ))}
            </div>
          );
        }}
        footer={
          <Button block disabled>
            Về trang bài
          </Button>
        }
      />
      {deck && (
        <Dialog open size="md" title={deck.name.trim() || 'Bộ thẻ'} onClose={() => setDeck(null)}>
          <Flashcards deck={deck} marks={{}} onMark={null} onBack={() => setDeck(null)} />
        </Dialog>
      )}
    </>
  );
}
