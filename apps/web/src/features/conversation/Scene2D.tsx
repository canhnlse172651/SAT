import { type ConvRole, type ConvTopicId, type DrawableFigure } from '@sat/shared';
import { HanziText, PinyinText } from '../../components';
import { ChibiStage } from '../chibi/ChibiStage';
import { canWebGL } from '../chibi/webgl';
import { Figure2D } from '../village/Figure2D';
import { CONV_TEXT } from './conversation-text';
import { OtherFigure, PlacePicture } from './places';

/**
 * The 2D scene of S30 (022 AC-4.2, AC-4.5): the place's picture behind, the HV's own chibi (011, as worn — the 3D figure
 * of the lobby, or its flat picture without WebGL; the default figure when the saved one cannot be loaded) on the left
 * with "Bạn · {vai}", the other side on the right with "{vai} · {Hanzi} {pinyin}" — since V26-58 whoever speaks with the
 * HV now (the opener, a branch's role), switched when another role says its first line.
 */
export function Scene2D({
  topic,
  name,
  you,
  other,
  figure,
}: {
  topic: ConvTopicId;
  name: string;
  you: string;
  other: ConvRole;
  figure: DrawableFigure;
}) {
  const has3d = canWebGL();
  return (
    <section className="conv-scene" aria-label={name}>
      <PlacePicture topic={topic} />
      <figure className="conv-scene__you">
        {has3d ? (
          <ChibiStage figure={figure} height={170} className="conv-scene__chibi" />
        ) : (
          <Figure2D figure={figure} />
        )}
        <figcaption className="conv-scene__tag">{CONV_TEXT.you(you)}</figcaption>
      </figure>
      <figure className="conv-scene__other" key={other.name} data-role={other.name}>
        <OtherFigure topic={topic} role={other.name} />
        <figcaption className="conv-scene__tag">
          {other.name} ·{' '}
          <HanziText serif={false} className="conv-scene__han">
            {other.hanzi}
          </HanziText>{' '}
          <PinyinText className="conv-scene__py">{other.pinyin}</PinyinText>
        </figcaption>
      </figure>
    </section>
  );
}
