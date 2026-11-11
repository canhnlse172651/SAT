import { useCallback, useState } from 'react';

/** 022 AC-7.2, AC-8.3: per device, never per account; defaults Pinyin on, Nghĩa off, Tự động đọc on. */
export interface SceneSettings {
  pinyin: boolean;
  meaning: boolean;
  autoRead: boolean;
}

const KEY = 'sat.conversation.settings';
const DEFAULTS: SceneSettings = { pinyin: true, meaning: false, autoRead: true };

function read(): SceneSettings {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const v = JSON.parse(raw) as Partial<SceneSettings>;
    return {
      pinyin: typeof v.pinyin === 'boolean' ? v.pinyin : DEFAULTS.pinyin,
      meaning: typeof v.meaning === 'boolean' ? v.meaning : DEFAULTS.meaning,
      autoRead: typeof v.autoRead === 'boolean' ? v.autoRead : DEFAULTS.autoRead,
    };
  } catch {
    return DEFAULTS;
  }
}

export function useSceneSettings(): [SceneSettings, (change: Partial<SceneSettings>) => void] {
  const [settings, setSettings] = useState<SceneSettings>(read);
  const update = useCallback((change: Partial<SceneSettings>) => {
    setSettings((s) => {
      const next = { ...s, ...change };
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // private mode: the choice lasts for this visit only
      }
      return next;
    });
  }, []);
  return [settings, update];
}
