/**
 * 022 V26-61 — topic 2 "Khách sạn" as a 3D story (spec §7 "Câu chuyện của chủ đề 2 – 8"): stage k is situation 2.k word
 * for word (AC-11.11 — no edit needed when chaining, §7 "Chỉnh sửa khi nối tình huống"), with the stage contexts rewritten
 * for the lobby and the time of the story, and two interludes without lines: the HV rides the lift up without the
 * suitcase, then down with it (moves of `room-hotel.ts`). Reviewed by the Chinese teacher before the topic switches
 * (AC-11.12, NFR-4).
 */
import type { StoryScript, StoryStageScript } from './story.js';
import { HOTEL } from './topic-2-hotel.js';

const stage = (id: string, context: string): StoryStageScript => {
  const s = HOTEL[id];
  if (!s) throw new Error(`missing ${id}`);
  return { ...s, context, moves: [] };
};

export const HOTEL_STORY_SCRIPT: StoryScript = {
  stages: [
    stage(
      'khach-san-1',
      'Bạn vừa tới một khách sạn ở Bắc Kinh vào buổi chiều và kéo vali vào sảnh. Bạn đã đặt phòng trên mạng với tên Lý Minh.',
    ),
    stage(
      'khach-san-2',
      'Buổi tối, điều hòa trong phòng không chạy. Bạn xuống sảnh để báo với lễ tân.',
    ),
    stage(
      'khach-san-3',
      'Hai ngày sau, bạn kéo vali xuống sảnh để trả phòng. Chuyến bay của bạn lúc 6 giờ tối.',
    ),
  ],
  interludes: [
    { after: 1, steps: [{ move: 'toLift' }, { move: 'liftUp' }] },
    { after: 2, steps: [{ move: 'toLift' }, { move: 'liftDown' }] },
  ],
};
