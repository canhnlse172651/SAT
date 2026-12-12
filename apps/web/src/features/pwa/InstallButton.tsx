import { Icon } from '../../components';
import { installFromPrompt, openIosGuide } from './install';
import { IosInstallGuide } from './IosInstallGuide';
import { usePwaStore } from './pwa-store';
import { isIos, useStandalone } from './standalone';
import './pwa.css';

const LABEL = 'Cài ứng dụng';

/**
 * 025 REQ-2: shown only while the browser offers installing SAT (Chrome / Edge / Samsung) or on iPhone / iPad (guide,
 * REQ-4), never inside the installed app (AC-2.3). `side` = GV sidebar foot with its label (AC-2.1); `head` = HV header
 * icon left of the cart, with an accessible name and a tooltip (AC-2.2). Opening it never leaves the screen (AC-2.6).
 */
export function InstallButton({ variant }: { variant: 'side' | 'head' }) {
  const standalone = useStandalone();
  const prompt = usePwaStore((s) => s.prompt);
  const ios = isIos();
  if (standalone || (!prompt && !ios)) return null;

  const onClick = () => {
    if (prompt) void installFromPrompt();
    else openIosGuide();
  };

  return (
    <>
      {variant === 'side' ? (
        <button type="button" className="pwa-install pwa-install--side" onClick={onClick}>
          <Icon name="download" size={18} />
          <span>{LABEL}</span>
        </button>
      ) : (
        <button
          type="button"
          className="pwa-install pwa-install--head"
          onClick={onClick}
          aria-label={LABEL}
          title={LABEL}
        >
          <Icon name="download" size={24} />
        </button>
      )}
      {ios && !prompt && <IosInstallGuide />}
    </>
  );
}
