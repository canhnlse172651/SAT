import type { GameState } from './engine/engine';
import { bannerText } from './run-text';

/** AC-4.2: lives, coins of the run, "{d} m", the question banner and "Tạm dừng" over the stage. */
export function RunHud({
  state,
  onPause,
  onReplay,
}: {
  state: GameState;
  onPause: () => void;
  /** AC-5.5: "Nghe lại" plays the word again until the question is answered. */
  onReplay: () => void;
}) {
  const q = state.question;
  return (
    <div className="run-hud">
      <div className="run-hud__bar">
        <span className="run-hud__lives" aria-label={`Mạng: ${state.lives}`}>
          {'♥'.repeat(Math.max(0, state.lives))}
          <span className="run-hud__lost" aria-hidden="true">
            {'♥'.repeat(Math.max(0, 3 - state.lives))}
          </span>
        </span>
        <span className="run-hud__coins" aria-label={`Xu: ${state.coins}`}>
          ● {state.coins}
        </span>
        <span className="run-hud__distance">{Math.floor(state.distance)} m</span>
        <button type="button" className="run-hud__pause" onClick={onPause}>
          Tạm dừng
        </button>
      </div>
      {state.phase === 'countdown' && (
        <p className="run-hud__countdown" aria-live="assertive">
          {Math.max(1, Math.ceil(state.countdownMs / 1000))}
        </p>
      )}
      {q && (
        <div className="run-hud__banner" aria-live="polite">
          {q.q.type === 'hanziToPinyin' ? (
            <>
              <span className="run-hud__hanzi" lang="zh-Hans">
                {q.q.word.hanzi}
              </span>{' '}
              · Chọn pinyin đúng
            </>
          ) : (
            bannerText(q)
          )}
          {q.q.type === 'listenToHanzi' && q.variant === 'listen' && (
            <button type="button" className="run-hud__replay" onClick={onReplay}>
              Nghe lại
            </button>
          )}
        </div>
      )}
      {state.answerLine && (
        <p className="run-hud__answer" aria-live="polite">
          {state.answerLine.text}
        </p>
      )}
      {state.flash?.ok && (
        <p className="run-hud__flash" aria-live="polite">
          Đúng! +5 xu
        </p>
      )}
    </div>
  );
}
