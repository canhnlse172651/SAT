/** 022 V26-61 — the 2D picture of each story topic's place (AC-21.1: the fallback when 3D cannot run). */
import type { ConvTopicId, DrawableFigure, RoomState } from '@sat/shared';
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
    default:
      return <Restaurant2D {...props} />;
  }
}
