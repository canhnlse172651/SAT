import type { FileKind } from '@sat/shared';
import { FILE_RULES } from '@sat/shared';
import { useRef } from 'react';

/** `accept` of a file input: the extensions of the kind. */
const acceptOf = (kind: FileKind) =>
  Object.keys(FILE_RULES[kind].types)
    .map((e) => `.${e}`)
    .join(',');

/** A hidden file input opened by a button; `multiple` lets the GV pick several files at once (AC-3.8). */
export function useFilesInput(kind: FileKind, onFiles: (files: File[]) => void, multiple = true) {
  const input = useRef<HTMLInputElement>(null);
  const element = (
    <input
      ref={input}
      type="file"
      hidden
      multiple={multiple}
      accept={acceptOf(kind)}
      onChange={(e) => {
        const files = [...(e.target.files ?? [])];
        e.target.value = '';
        if (files.length) onFiles(files);
      }}
    />
  );
  return { element, open: () => input.current?.click() };
}

/** A hidden file input for one file, opened by a button. */
export function useFileInput(kind: FileKind, onFile: (file: File) => void) {
  return useFilesInput(
    kind,
    (files) => {
      if (files[0]) onFile(files[0]);
    },
    false,
  );
}
