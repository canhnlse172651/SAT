import {
  CHIBI_COLORS,
  CHIBI_SKINS,
  CHIBI_SLOTS,
  type ChibiColor,
  type DrawableFigure,
  PROFILE_MESSAGES as M,
  STARTER_FIGURES,
  fitToBase,
} from '@sat/shared';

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

/** AC-16.22: a palette, each swatch named "<group>: <colour>" (e.g. "Màu da: Bánh mật"). */
function Swatches<T extends string>({
  name,
  legend,
  colors,
  cssVar,
  value,
  disabled,
  onPick,
}: {
  name: string;
  legend: string;
  colors: readonly { id: T; label: string }[];
  cssVar: (id: T) => string;
  value: T;
  disabled: boolean;
  onPick: (id: T) => void;
}) {
  return (
    <fieldset className="fg-group" disabled={disabled}>
      <legend className="fg-group__title">{legend}</legend>
      <div className="fg-swatches">
        {colors.map((c) => (
          <label key={c.id} className="fg-swatch" title={c.label}>
            <input
              type="radio"
              name={name}
              value={c.id}
              checked={value === c.id}
              aria-label={`${legend}: ${c.label}`}
              onChange={() => onPick(c.id)}
            />
            <span style={{ background: `var(${cssVar(c.id)})` }} aria-hidden="true" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const chibiVar = (id: ChibiColor) => `--chibi-${id}`;

/**
 * "Cơ bản" of the modal (AC-16.11, AC-16.22, free): Nhân vật gốc, Màu da, Tóc and Màu tóc — items have no colour choice
 * (AC-16.23). On the default figure only the base can be picked (AC-16.2); picking it applies the starter set (AC-16.3).
 * Switching Nam ↔ Nữ takes off the items of the other gender and reports them (AC-16.26).
 */
export function BasicChoices({
  figure,
  disabled,
  onChange,
}: {
  figure: DrawableFigure;
  disabled: boolean;
  /** `removed`: ids of the items a Nam ↔ Nữ switch took off (AC-16.26). */
  onChange: (f: DrawableFigure, removed?: readonly string[]) => void;
}) {
  const isDefault = figure.base === 'neutral';
  const locked = disabled || isDefault;
  const set = (changes: Partial<DrawableFigure>) => onChange({ ...figure, ...changes });
  const pickBase = (base: string) => {
    if (base !== 'male' && base !== 'female') return;
    // AC-16.3: leaving the default figure applies the starter set; afterwards only the body changes (AC-16.4), except
    // items of the other gender, which come off (AC-16.26)
    if (isDefault) {
      onChange(STARTER_FIGURES[base]);
      return;
    }
    const { figure: fitted, removed } = fitToBase({ ...figure, base });
    onChange(fitted, removed);
  };

  return (
    <section className="fg-basic" aria-labelledby="fg-basic-title">
      <h3 id="fg-basic-title" className="fg-part__title">
        Cơ bản
      </h3>
      <Choices
        name="fg-base"
        legend={CHIBI_SLOTS.base.label}
        options={CHIBI_SLOTS.base.options}
        value={isDefault ? null : figure.base}
        disabled={disabled}
        onPick={pickBase}
      />
      {isDefault && <p className="fg-hint small">{M.pickBase}</p>}
      <Swatches
        name="fg-skin"
        legend="Màu da"
        colors={CHIBI_SKINS}
        cssVar={(id) => `--skin-${id}`}
        value={figure.skin}
        disabled={locked}
        onPick={(skin) => set({ skin })}
      />
      <Choices
        name="fg-hair"
        legend={CHIBI_SLOTS.hair.label}
        options={CHIBI_SLOTS.hair.options}
        value={isDefault ? null : figure.hair}
        disabled={locked}
        onPick={(hair) => set({ hair: hair as DrawableFigure['hair'] })}
      />
      <Swatches
        name="fg-hairColor"
        legend={CHIBI_SLOTS.hair.colorLabel}
        colors={CHIBI_COLORS}
        cssVar={chibiVar}
        value={figure.hairColor}
        disabled={locked}
        onPick={(hairColor) => set({ hairColor })}
      />
    </section>
  );
}
