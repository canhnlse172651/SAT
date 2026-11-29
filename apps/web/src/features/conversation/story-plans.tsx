/** 022 V26-61 — the 2D picture of each story topic's place (AC-21.1: the fallback when 3D cannot run). */
import type { ConvTopicId, DrawableFigure, RoomState } from '@sat/shared';
import { Hotel2D } from './Hotel2D';
import { Place2D } from './Place2D';
import { Restaurant2D } from './Restaurant2D';
import type { Anchors } from './story-scene';

export interface Plan2DProps {
  room: RoomState;
  figure: DrawableFigure;
  onAnchors: (a: Anchors) => void;
  onTapCharacter: (who: string) => void;
}

/** The 2D picture of `topic` (the restaurant's until a topic has its own). */
export function StoryPlan2D({ topic, ...props }: Plan2DProps & { topic: ConvTopicId }) {
  switch (topic) {
    case 'khach-san':
      return <Hotel2D {...props} />;
    case 'nha-hang':
      return <Restaurant2D {...props} />;
    default:
      return <Place2D topic={topic} {...props} />;
  }
}
