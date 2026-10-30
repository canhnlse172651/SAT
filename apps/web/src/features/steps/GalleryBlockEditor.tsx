import {
  type BlockOf,
  FILE_RULES,
  type FileRef,
  STEP_LIMITS,
  STEP_MESSAGES as SM,
  formatSize,
  newBlockId,
} from '@sat/shared';
import { useId, useState } from 'react';
import { Button, Icon } from '../../components';
import { Cell, RowTools } from './editor-parts';
import { UploadStatus } from './FileBlockEditor';
import { fileUrl } from './step-dom';
import { move, patchBlock, replaceAt } from './step-content';
import { chooseFile, useStepEditorStore } from './step-editor-store';
import { useDragList } from './use-drag-list';
import { useFileInput, useFilesInput } from './use-file-input';

type Gallery = BlockOf<'gallery'>;
type GalleryImage = Gallery['images'][number];

const uploadKey = (itemId: string, blockId: string, imageId: string) =>
  `${itemId}/${blockId}/${imageId}`;

/** Puts a stored file into one image of the gallery's *current* working copy (the GV may have edited meanwhile). */
const putFile = (itemId: string, blockId: string, imageId: string) => (ref: FileRef) =>
  patchBlock(itemId, blockId, (b) =>
    b.type === 'gallery'
      ? { ...b, images: b.images.map((i) => (i.id === imageId ? { ...i, file: ref } : i)) }
      : b,
  );

/** One image of the gallery: thumbnail, upload state, "Nhãn", order and delete. */
function GalleryImageRow({
  itemId,
  blockId,
  image,
  index,
  count,
  drag,
  onLabel,
  onMove,
  onDelete,
}: {
  itemId: string;
  blockId: string;
  image: GalleryImage;
  index: number;
  count: number;
  drag: ReturnType<typeof useDragList>;
  onLabel: (label: string) => void;
  onMove: (to: number) => void;
  onDelete: () => void;
}) {
  const key = uploadKey(itemId, blockId, image.id);
  const upload = useStepEditorStore((s) => s.uploads[key]);
  const picker = useFileInput('image', (file) =>
    chooseFile(key, itemId, 'image', file, putFile(itemId, blockId, image.id)),
  );
  const n = index + 1;
  return (
    <li className="st-gallery__item" {...drag.target(index)}>
      {picker.element}
      <span className="st-gallery__thumb">
        {image.file ? (
          <img src={fileUrl(image.file)} alt={image.label || image.file.name} />
        ) : (
          <Icon name="image" size={22} />
        )}
      </span>
      <div className="st-gallery__fields">
        <Cell
          label={`Nhãn ảnh ${n}`}
          placeholder="Nhãn · không bắt buộc"
          value={image.label}
          maxLength={STEP_LIMITS.imageLabelMax}
          onChange={onLabel}
        />
        {upload ? (
          <UploadStatus upload={upload} onPickAnother={picker.open} />
        ) : (
          <span className="st-inline">
            {image.file && (
              <span className="small muted st-gallery__name">
                {image.file.name} · {formatSize(image.file.size)}
              </span>
            )}
            <Button size="sm" variant={image.file ? 'ghost' : 'outline'} onClick={picker.open}>
              <Icon name="upload" size={15} />
              {image.file ? 'Thay ảnh' : 'Chọn ảnh'}
            </Button>
          </span>
        )}
      </div>
      <RowTools
        noun="ảnh"
        index={index}
        count={count}
        grip={drag.grip(index)}
        onMove={onMove}
        onDelete={onDelete}
      />
    </li>
  );
}

/**
 * "Bộ ảnh" (AC-3.8): up to 12 ordered images, several chosen at once with "Thêm ảnh" (each uploaded like an image block
 * — kind `image`), a "Nhãn" per image, "Lên" / "Xuống" / delete, and the block's "Chú thích" (AC-3.4).
 */
export function GalleryBlockEditor({
  itemId,
  block,
  error,
  onChange,
}: {
  itemId: string;
  block: Gallery;
  /** "Chưa hoàn chỉnh: Bộ ảnh chưa có ảnh" while no image has a file. */
  error: string | undefined;
  onChange: (block: Gallery) => void;
}) {
  const [notice, setNotice] = useState<string | null>(null);
  const cancel = useStepEditorStore((s) => s.cancel);
  const fullId = useId();
  const images = block.images;
  const set = (next: GalleryImage[]) => onChange({ ...block, images: next });
  const drag = useDragList((from, to) => set(move(images, from, to)));
  const room = STEP_LIMITS.imagesPerGallery - images.length;
  const full = room <= 0;

  // Only the first files that fit are added (AC-3.8); each gets its place now and its file when its upload ends.
  const picker = useFilesInput('image', (files) => {
    const taken = files.slice(0, Math.max(0, room));
    setNotice(files.length > taken.length ? SM.maxImages : null);
    const added = taken.map(() => ({ id: newBlockId(), file: null, label: '' }));
    if (!added.length) return;
    set([...images, ...added]);
    taken.forEach((file, i) => {
      const id = added[i]?.id;
      if (id)
        chooseFile(
          uploadKey(itemId, block.id, id),
          itemId,
          'image',
          file,
          putFile(itemId, block.id, id),
        );
    });
  });

  return (
    <div className="st-file">
      {picker.element}
      {images.length > 0 && (
        <ol className="st-gallery" aria-label="Ảnh của bộ ảnh">
          {images.map((img, i) => (
            <GalleryImageRow
              key={img.id}
              itemId={itemId}
              blockId={block.id}
              image={img}
              index={i}
              count={images.length}
              drag={drag}
              onLabel={(label) => set(replaceAt(images, i, { ...img, label }))}
              onMove={(to) => set(move(images, i, to))}
              onDelete={() => {
                cancel(uploadKey(itemId, block.id, img.id));
                setNotice(null);
                set(images.filter((_, k) => k !== i));
              }}
            />
          ))}
        </ol>
      )}
      <div className="st-inline">
        <Button
          size="sm"
          variant="outline"
          disabled={full}
          aria-describedby={full ? fullId : undefined}
          onClick={picker.open}
        >
          <Icon name="plus" size={15} />
          Thêm ảnh
        </Button>
        <span id={fullId} className="small muted">
          {full
            ? SM.maxImages
            : `${FILE_RULES.image.formats} · tối đa ${formatSize(FILE_RULES.image.maxBytes)} mỗi ảnh`}{' '}
          · {images.length}/{STEP_LIMITS.imagesPerGallery} ảnh
        </span>
      </div>
      {notice && (
        <p className="field__error" role="alert">
          {notice}
        </p>
      )}
      {error && <p className="field__error">{error}</p>}
      <Cell
        visibleLabel
        label="Chú thích"
        placeholder="Không bắt buộc · tối đa 200 ký tự"
        value={block.caption}
        maxLength={STEP_LIMITS.captionMax}
        onChange={(caption) => onChange({ ...block, caption })}
      />
    </div>
  );
}
