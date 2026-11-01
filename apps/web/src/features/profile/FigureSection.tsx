import {
  CHIBI_COLORS,
  CHIBI_SLOTS,
  type ChibiColor,
  DEFAULT_FIGURE,
  type DrawableFigure,
  PROFILE_MESSAGES as M,
  STARTER_FIGURES,
  figureEquals,
} from '@sat/shared';
import { useEffect, useState } from 'react';
import { useBlocker } from 'react-router';
import { Button, ConfirmDialog, ErrorState, Skeleton } from '../../components';
import { useToastStore } from '../toast/toast-store';
import { useFigureStore } from './figure-store';
import { FigurePreview } from './FigurePreview';

type Group = 'hair' | 'hat' | 'top' | 'bottom' | 'accessory' | 'shoes';
const GROUPS: Group[] = ['hair', 'hat', 'top', 'bottom', 'accessory', 'shoes'];
const COLOR_OF: Partial<Record<Group, 'hairColor' | 'topColor' | 'bottomColor'>> = {
  hair: 'hairColor',
  top: 'topColor',
  bottom: 'bottomColor',
};

/** A group's choices as native radios (Tab, arrows, Space work as a radio group — NFR-10). */
function Choices({
  name,
  legend,
  options,
  value,
  disabled,
  onPick,
}: {
  name: string;
  legend: string;
  options: readonly { id: string; label: string }[];
  value: string | null;
  disabled: boolean;
  onPick: (id: string) => void;
}) {
  return (
    <fieldset className="fg-group" disabled={disabled}>
      <legend className="fg-group__title">{legend}</legend>
      <div className="fg-chips">
        {options.map((o) => (
          <label key={o.id} className="fg-chip">
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={value === o.id}
              onChange={() => onPick(o.id)}
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** AC-16.5: the 8 colours of a group, each named "Màu tóc: Nâu". */
function Palette({
  name,
  colorLabel,
  value,
  disabled,
  onPick,
}: {
  name: string;
  colorLabel: string;
  value: ChibiColor;
  disabled: boolean;
  onPick: (c: ChibiColor) => void;
}) {
  return (
    <div className="fg-swatches" role="radiogroup" aria-label={colorLabel}>
      {CHIBI_COLORS.map((c) => (
        <label key={c.id} className="fg-swatch" title={c.label}>
          <input
            type="radio"
            name={name}
            value={c.id}
            checked={value === c.id}
            disabled={disabled}
            aria-label={`${colorLabel}: ${c.label}`}
            onChange={() => onPick(c.id)}
          />
          <span style={{ background: `var(--chibi-${c.id})` }} aria-hidden="true" />
        </label>
      ))}
    </div>
  );
}

/** "Nhân vật của tôi" on S10 (REQ-16 … REQ-18). */
export function FigureSection() {
  const status = useFigureStore((s) => s.status);
  const saved = useFigureStore((s) => s.saved);
  const draft = useFigureStore((s) => s.draft);
  const busy = useFigureStore((s) => s.busy);
  const load = useFigureStore((s) => s.load);
  const setDraft = useFigureStore((s) => s.setDraft);
  const discard = useFigureStore((s) => s.discard);
  const save = useFigureStore((s) => s.save);
  const reset = useFigureStore((s) => s.reset);
  const push = useToastStore((s) => s.push);
  const [confirmReset, setConfirmReset] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void load();
  }, [load]);

  const dirty = status === 'ok' && !figureEquals(draft, saved ?? DEFAULT_FIGURE);
  const isDefault = draft.base === 'neutral';

  // AC-17.6: leaving S10 inside the app with unsaved changes asks first ("Ở lại" is the default).
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && currentLocation.pathname !== nextLocation.pathname,
  );

  const pick = (next: DrawableFigure) => {
    setError(null);
    setDraft(next);
  };
  const pickBase = (base: string) => {
    if (base !== 'male' && base !== 'female') return;
    // AC-16.3: leaving the default figure applies the starter set; afterwards only the body changes (AC-16.4).
    pick(isDefault ? STARTER_FIGURES[base] : { ...draft, base });
  };
  const onSave = async () => {
    const err = await save();
    setError(err);
    if (err) push(err, 'error');
    else push(M.figureSaved, 'success');
  };
  const onReset = async () => {
    const err = await reset();
    setConfirmReset(false);
    setError(err);
    if (err) push(err, 'error');
    else push(M.figureReset, 'success');
  };

  return (
    <section
      className="card pf-block pf-figure"
      aria-labelledby="pf-figure"
      data-figure-dirty={dirty}
    >
      <h2 id="pf-figure" className="pf-block__title">
        Nhân vật của tôi
      </h2>
      <p className="small muted">{M.figureSeenBy}</p>

      {status === 'error' ? (
        <ErrorState title={M.figureLoadError} message="" onRetry={() => void load()} />
      ) : status !== 'ok' ? (
        <Skeleton height={320} />
      ) : (
        <>
          <FigurePreview figure={draft} />

          <Choices
            name="fg-base"
            legend={CHIBI_SLOTS.base.label}
            options={CHIBI_SLOTS.base.options}
            value={isDefault ? null : draft.base}
            disabled={busy}
            onPick={pickBase}
          />
          {isDefault && <p className="fg-hint small">{M.pickBase}</p>}

          {GROUPS.map((g) => {
            const slot = CHIBI_SLOTS[g];
            const colorKey = COLOR_OF[g];
            return (
              <div key={g} className="fg-slot">
                <Choices
                  name={`fg-${g}`}
                  legend={slot.label}
                  options={slot.options}
                  value={isDefault ? null : draft[g]}
                  disabled={isDefault || busy}
                  onPick={(id) => pick({ ...draft, [g]: id })}
                />
                {colorKey && 'colorLabel' in slot && (
                  <Palette
                    name={`fg-${colorKey}`}
                    colorLabel={slot.colorLabel}
                    value={draft[colorKey]}
                    disabled={isDefault || busy}
                    onPick={(c) => pick({ ...draft, [colorKey]: c })}
                  />
                )}
              </div>
            );
          })}

          {error && (
            <p className="err-msg" role="alert">
              {error}
            </p>
          )}
          <div className="fg-actions">
            {dirty && <p className="fg-dirty small">{M.unsaved}</p>}
            <Button onClick={() => void onSave()} disabled={!dirty} loading={busy}>
              Lưu
            </Button>
            <Button variant="outline" onClick={discard} disabled={!dirty || busy}>
              Hủy thay đổi
            </Button>
            <Button variant="ghost" onClick={() => setConfirmReset(true)} disabled={!saved || busy}>
              Đặt lại mặc định
            </Button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={confirmReset}
        title="Đặt lại mặc định"
        message={M.confirmReset}
        confirmLabel="Đặt lại"
        loading={busy}
        onConfirm={() => void onReset()}
        onCancel={() => setConfirmReset(false)}
      />
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Rời trang?"
        message={M.leaveFigure}
        confirmLabel="Rời trang"
        cancelLabel="Ở lại"
        onConfirm={() => {
          discard();
          blocker.proceed?.();
        }}
        onCancel={() => blocker.reset?.()}
      />
    </section>
  );
}
