import { type JSX, useEffect, useRef } from 'react';
import { useProgressStore } from '../conversation/progress-store';
import { useStoryStore } from '../conversation/story-store';
import { topicBadge } from '../conversation/topic-badge';
import {
  VILLAGE_ITEMS,
  VILLAGE_TEXT,
  focusSoon,
  itemLabel,
  type ItemId,
  type VillageItem,
} from './village-items';

/**
 * 022 V26-57 AC-22.6: a flat picture of each place after its redesign, showing at least two checklist features of §7
 * (named in `data-pic` for QA).
 */
const PLACE_PICS: Partial<Record<ItemId, { features: string[]; svg: JSX.Element }>> = {
  conv1: {
    features: ['redRoof', 'awning', 'lanterns', 'terrace', 'parasol', 'sign'],
    svg: (
      <>
        <rect x="14" y="16" width="36" height="20" className="village-pic__wall" />
        <path d="M10 17 L32 5 L54 17 Z" className="village-pic__red" />
        <rect x="12" y="19" width="40" height="5" className="village-pic__red" />
        <rect x="26" y="19" width="12" height="4" rx="1" className="village-pic__white" />
        <circle cx="17" cy="27" r="2.6" className="village-pic__red" />
        <circle cx="47" cy="27" r="2.6" className="village-pic__red" />
        <rect x="28" y="26" width="8" height="10" className="village-pic__wood" />
        <rect x="6" y="36" width="10" height="2" className="village-pic__wood" />
        <circle cx="11" cy="31" r="5" className="village-pic__red" />
        <rect x="48" y="36" width="10" height="2" className="village-pic__wood" />
      </>
    ),
  },
  conv2: {
    features: ['storeys4', 'balconies', 'canopy', 'revolvingDoor', 'flag', 'sign'],
    svg: (
      <>
        <rect x="18" y="4" width="28" height="34" className="village-pic__glass" />
        <rect x="16" y="2" width="32" height="3" className="village-pic__steel" />
        {[9, 16, 23, 30].map((y) => (
          <rect key={y} x="22" y={y} width="20" height="3" className="village-pic__white" />
        ))}
        <rect x="21" y="13" width="6" height="1.5" className="village-pic__dark" />
        <rect x="37" y="13" width="6" height="1.5" className="village-pic__dark" />
        <rect x="24" y="31" width="16" height="7" rx="1" className="village-pic__red" />
        <circle cx="32" cy="35" r="3" className="village-pic__cyan" />
        <rect x="28" y="6" width="8" height="3" className="village-pic__navy" />
        <rect x="50" y="16" width="1.5" height="20" className="village-pic__dark" />
        <path d="M51.5 16 L58 18 L51.5 20 Z" className="village-pic__red" />
      </>
    ),
  },
  conv3: {
    features: ['glassFront', 'sign', 'carts', 'stalls', 'stripedCanopies', 'fruit3colours'],
    svg: (
      <>
        <rect x="8" y="14" width="34" height="22" className="village-pic__white" />
        <rect x="8" y="12" width="34" height="4" className="village-pic__red" />
        <rect x="11" y="19" width="28" height="15" className="village-pic__glass" />
        <rect x="10" y="37" width="5" height="4" className="village-pic__dark" />
        <rect x="16" y="37" width="5" height="4" className="village-pic__dark" />
        <rect x="44" y="24" width="16" height="4" className="village-pic__red" />
        <rect x="46" y="24" width="3" height="4" className="village-pic__white" />
        <rect x="53" y="24" width="3" height="4" className="village-pic__white" />
        <rect x="45" y="30" width="14" height="6" className="village-pic__wood" />
        <circle cx="48" cy="30" r="2" className="village-pic__red" />
        <circle cx="52" cy="30" r="2" className="village-pic__gold" />
        <circle cx="56" cy="30" r="2" className="village-pic__leaf" />
      </>
    ),
  },
  conv4: {
    features: ['smallest', 'cupOnRoof', 'straw', 'pearls', 'orderWindow', 'tables', 'signs'],
    svg: (
      <>
        <rect x="20" y="24" width="24" height="12" className="village-pic__pink" />
        <path d="M17 25 L32 17 L47 25 Z" className="village-pic__navy" />
        <rect x="26" y="6" width="12" height="12" rx="2" className="village-pic__peach" />
        <rect x="25" y="5" width="14" height="2.5" className="village-pic__white" />
        <rect x="34" y="1" width="1.6" height="7" className="village-pic__red" />
        <circle cx="29" cy="15" r="1.3" className="village-pic__dark" />
        <circle cx="32" cy="16" r="1.3" className="village-pic__dark" />
        <circle cx="35" cy="15" r="1.3" className="village-pic__dark" />
        <rect x="22" y="28" width="9" height="6" className="village-pic__glass" />
        <rect x="36" y="27" width="6" height="3" className="village-pic__white" />
        <circle cx="12" cy="36" r="3.5" className="village-pic__white" />
        <circle cx="52" cy="36" r="3.5" className="village-pic__white" />
      </>
    ),
  },
  conv5: {
    features: ['shelter', 'taxi', 'metroStairs', 'metroSign', 'signpost'],
    svg: (
      <>
        <rect x="4" y="14" width="16" height="2.5" className="village-pic__steel" />
        <rect x="5" y="16" width="1.5" height="12" className="village-pic__dark" />
        <rect x="18" y="16" width="1.5" height="12" className="village-pic__dark" />
        <rect x="7" y="23" width="10" height="2" className="village-pic__wood" />
        <rect x="24" y="22" width="16" height="12" className="village-pic__dark" />
        <rect x="26" y="26" width="12" height="2" className="village-pic__white" />
        <rect x="26" y="30" width="12" height="2" className="village-pic__white" />
        <rect x="28" y="14" width="8" height="5" rx="1" className="village-pic__navy" />
        <rect x="44" y="28" width="16" height="7" rx="2" className="village-pic__gold" />
        <rect x="47" y="24" width="10" height="5" rx="1" className="village-pic__gold" />
        <rect x="50" y="22" width="4" height="2" className="village-pic__white" />
        <circle cx="47" cy="36" r="2" className="village-pic__dark" />
        <circle cx="57" cy="36" r="2" className="village-pic__dark" />
        <rect x="42" y="8" width="1.5" height="18" className="village-pic__dark" />
        <rect x="43" y="9" width="7" height="2.5" className="village-pic__cyan" />
        <rect x="36" y="13" width="6" height="2.5" className="village-pic__gold" />
      </>
    ),
  },
  conv6: {
    features: ['whiteBuilding3', 'redCross', 'ambulance', 'pharmacy', 'greenCross', 'canopy'],
    svg: (
      <>
        <rect x="20" y="6" width="30" height="32" className="village-pic__white" />
        <rect x="33" y="9" width="4" height="12" className="village-pic__red" />
        <rect x="29" y="13" width="12" height="4" className="village-pic__red" />
        {[24, 29].map((y) => (
          <rect key={y} x="23" y={y} width="24" height="2.5" className="village-pic__glass" />
        ))}
        <rect x="22" y="33" width="7" height="5" className="village-pic__glass" />
        <rect x="24" y="31" width="3" height="1" className="village-pic__leaf" />
        <rect x="25" y="30" width="1" height="3" className="village-pic__leaf" />
        <rect x="36" y="32" width="12" height="2" className="village-pic__white" />
        <rect x="4" y="30" width="14" height="8" rx="2" className="village-pic__white" />
        <rect x="4" y="34" width="14" height="2" className="village-pic__red" />
        <circle cx="7" cy="39" r="1.8" className="village-pic__dark" />
        <circle cx="15" cy="39" r="1.8" className="village-pic__dark" />
      </>
    ),
  },
  conv7: {
    features: ['columns4', 'pediment', 'steps', 'atm', 'postOffice', 'mailbox'],
    svg: (
      <>
        <rect x="6" y="18" width="32" height="20" className="village-pic__stone" />
        <path d="M4 18 L22 8 L40 18 Z" className="village-pic__white" />
        {[10, 17, 24, 31].map((x) => (
          <rect key={x} x={x} y="20" width="3" height="16" className="village-pic__white" />
        ))}
        <rect x="35" y="26" width="3" height="7" className="village-pic__navy" />
        <rect x="42" y="20" width="18" height="18" className="village-pic__wall" />
        <path d="M40 21 L51 12 L62 21 Z" className="village-pic__roof" />
        <rect x="44" y="24" width="14" height="3" className="village-pic__leaf" />
        <rect x="56" y="30" width="4" height="8" rx="1" className="village-pic__leaf" />
      </>
    ),
  },
  airport: {
    features: ['runway', 'plane', 'tower', 'terminal', 'fence'],
    svg: (
      <>
        <rect x="6" y="30" width="52" height="8" className="village-pic__dark" />
        {[12, 22, 32, 42].map((x) => (
          <rect key={x} x={x} y="33.5" width="5" height="1.2" className="village-pic__white" />
        ))}
        <rect x="14" y="8" width="30" height="10" rx="1" className="village-pic__glass" />
        <rect x="12" y="6" width="34" height="3" className="village-pic__steel" />
        <rect x="50" y="4" width="4" height="16" className="village-pic__white" />
        <rect x="48" y="3" width="8" height="4" className="village-pic__glass" />
        <rect x="24" y="22" width="18" height="4" rx="2" className="village-pic__white" />
        <rect x="31" y="18" width="4" height="12" className="village-pic__white" />
        <rect x="24" y="22" width="4" height="2" className="village-pic__red" />
      </>
    ),
  },
  // 024 AC-2.4 (V26-67): the double-roofed main hall behind the three-bay paifang, bamboo on both sides, red walls
  temple: {
    features: ['paifang', 'doubleRoof', 'bamboo', 'walls'],
    svg: (
      <>
        <rect x="2" y="30" width="60" height="7" className="village-pic__red" />
        <rect x="2" y="29" width="60" height="1.6" className="village-pic__roof" />
        <rect x="14" y="16" width="36" height="12" className="village-pic__stone" />
        <path d="M6 18 Q32 13 58 18 L54 13 Q32 10 10 13 Z" className="village-pic__roof" />
        <rect x="20" y="8" width="24" height="5" className="village-pic__red" />
        <path d="M10 9 Q32 3 54 9 L50 5 Q32 1 14 5 Z" className="village-pic__roof" />
        <circle cx="32" cy="23" r="3.6" className="village-pic__red" />
        {[20, 44].map((x) => (
          <circle key={x} cx={x} cy="21.5" r="2" className="village-pic__dark" />
        ))}
        {[3, 7, 56, 60].map((x) => (
          <rect key={x} x={x} y="12" width="1.2" height="25" className="village-pic__leaf" />
        ))}
        <ellipse cx="5" cy="12" rx="4" ry="2.5" className="village-pic__leaf" />
        <ellipse cx="59" cy="12" rx="4" ry="2.5" className="village-pic__leaf" />
        {[21, 28, 36, 43].map((x) => (
          <rect key={x} x={x} y="31" width="1.8" height="11" className="village-pic__red" />
        ))}
        <rect x="18" y="33" width="28" height="1.5" className="village-pic__navy" />
        <rect x="29" y="33.4" width="6" height="3" className="village-pic__gold" />
        <path d="M24 32 Q32 28 40 32 L38 30 Q32 27.5 26 30 Z" className="village-pic__gold" />
        <path d="M16 35 Q20 33 24.5 35 L23.5 33.6 Q20 32.4 17 33.6 Z" className="village-pic__gold" />
        <path d="M39.5 35 Q44 33 48 35 L47 33.6 Q44 32.4 40.5 33.6 Z" className="village-pic__gold" />
        <rect x="14" y="42" width="36" height="2.5" className="village-pic__stone" />
      </>
    ),
  },
  station: {
    features: ['clock', 'tracks', 'train', 'platform', 'canopy', 'crossing'],
    svg: (
      <>
        <rect x="8" y="12" width="30" height="16" className="village-pic__wall" />
        <rect x="6" y="10" width="34" height="3" className="village-pic__roof" />
        <circle cx="23" cy="18" r="3" className="village-pic__white" />
        <rect x="22.8" y="15.5" width="0.6" height="3" className="village-pic__dark" />
        <rect x="42" y="10" width="18" height="3" className="village-pic__steel" />
        <rect x="42" y="13" width="18" height="2" className="village-pic__paving" />
        {[30, 36].map((y) => (
          <rect key={y} x="2" y={y} width="60" height="1.2" className="village-pic__dark" />
        ))}
        {[6, 14, 22, 30, 38, 46, 54].map((x) => (
          <rect key={x} x={x} y="29" width="2" height="9" className="village-pic__wood" />
        ))}
        <rect x="20" y="20" width="12" height="7" rx="1" className="village-pic__navy" />
        <rect x="33" y="20" width="14" height="7" rx="1" className="village-pic__white" />
        <rect x="33" y="24" width="14" height="1.5" className="village-pic__red" />
      </>
    ),
  },
};

/** Flat pictures of the buildings for the 2D map (decoration; the card carries the name). */
function ItemPicture({ id }: { id: ItemId }) {
  const place = PLACE_PICS[id];
  if (place)
    return (
      <svg
        className="village-pic"
        viewBox="0 0 64 48"
        aria-hidden="true"
        data-pic={place.features.join(',')}
      >
        <rect x="2" y="34" width="60" height="12" rx="6" className="village-pic__ground" />
        {place.svg}
      </svg>
    );
  return (
    <svg className="village-pic" viewBox="0 0 64 48" aria-hidden="true">
      <rect x="2" y="34" width="60" height="12" rx="6" className="village-pic__ground" />
      {id === 'runner' && (
        <>
          <rect x="6" y="36" width="52" height="5" className="village-pic__path" />
          <path d="M18 40 A14 14 0 0 1 46 40" className="village-pic__arch" />
          <path d="M12 38 V14 l12 4 -12 4" className="village-pic__flag" />
        </>
      )}
      {id === 'quiz' && (
        <>
          <rect x="14" y="16" width="36" height="22" className="village-pic__navy" />
          <rect x="12" y="13" width="40" height="4" className="village-pic__cyan" />
          <rect x="22" y="6" width="20" height="7" className="village-pic__board" />
        </>
      )}
      {id === 'store' && (
        <>
          <rect x="14" y="26" width="36" height="12" className="village-pic__wood" />
          <path d="M10 22 L14 12 H50 L54 22 Z" className="village-pic__awning" />
          <circle cx="54" cy="10" r="5" className="village-pic__gold" />
        </>
      )}
      {id === 'lucky' && (
        <>
          <rect x="16" y="22" width="32" height="16" className="village-pic__wall" />
          <path d="M12 22 L16 14 H48 L52 22 Z" className="village-pic__awning" />
          <rect x="22" y="6" width="20" height="7" rx="1" className="village-pic__awning" />
          <circle cx="32" cy="9.5" r="2.6" className="village-pic__gold" />
          <circle cx="13" cy="28" r="3" className="village-pic__awning" />
          <circle cx="51" cy="28" r="3" className="village-pic__awning" />
        </>
      )}
      {(id === 'soon1' || id === 'soon2' || id === 'soon3') && (
        <>
          <rect x="22" y="18" width="20" height="20" className="village-pic__wall" />
          <path
            d="M18 19 L32 4 L46 19 Z"
            className={id === 'soon3' ? 'village-pic__roof' : 'village-pic__purple'}
          />
          <rect x="28" y="26" width="8" height="7" rx="1" className="village-pic__gold" />
        </>
      )}
    </svg>
  );
}

/**
 * The 2D S26 (019 AC-11.3): without 3D, the buildings as a grid of cards in §7 order — picture, name, description, chip —
 * with the same actions as on the map.
 */
export function VillageGrid({
  playing,
  focusItem,
  busy,
  onSelect,
}: {
  playing: boolean;
  focusItem: ItemId | null;
  busy: boolean;
  onSelect: (item: VillageItem, el: HTMLElement | null, via?: 'walk' | 'list' | 'card') => void;
}) {
  const refs = useRef(new Map<ItemId, HTMLButtonElement>());
  const best = useProgressStore((st) => st.best);
  const story = useStoryStore((st) => st.progress);
  useEffect(() => {
    if (focusItem) focusSoon(() => refs.current.get(focusItem));
  }, [focusItem]);
  return (
    <div className="village-grid" data-village='{"scene":"2d"}'>
      <p className="village-grid__note">{VILLAGE_TEXT.no3d}</p>
      <ul className="village-grid__list" aria-label={VILLAGE_TEXT.listLabel}>
        {VILLAGE_ITEMS.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              ref={(el) => {
                if (el) refs.current.set(item.id, el);
                else refs.current.delete(item.id);
              }}
              className={`village-card village-card--${item.kind}`}
              data-item={item.id}
              data-store-opener={item.kind === 'store' ? 'village' : undefined}
              aria-label={itemLabel(
                item,
                playing,
                item.topic ? topicBadge(item.topic, best, story) : undefined,
              )}
              onClick={(e) => {
                if (!busy) onSelect(item, e.currentTarget, 'card');
              }}
            >
              <ItemPicture id={item.id} />
              <span className="village-card__name">{item.name}</span>
              <span className="village-card__desc">{item.description}</span>
              {item.id === 'quiz' && playing && (
                <span className="village-label__chip">{VILLAGE_TEXT.playing}</span>
              )}
              {item.topic && (
                <span className="village-label__count">{topicBadge(item.topic, best, story)}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
