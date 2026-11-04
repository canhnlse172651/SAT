import { QUIZ_RULE_STEPS } from '@sat/shared';
import type { ReactNode } from 'react';
import { Button } from '../../components';
import { useQuizStore } from './quiz-store';
import { usePanelFocus } from './use-panel-focus';

/**
 * "Thể lệ" (018 REQ-2): one of the 8 steps of §7 at a time, "Bước {i}/8", "Trước" from step 2, "Tiếp" and "Thoát". Only
 * "Tiếp" on step 8 opens the bet; no key or button skips a step (AC-2.4).
 */
export function RulesPanel({ onExit, tools }: { onExit: () => void; tools: ReactNode }) {
  const step = useQuizStore((s) => s.step);
  const nextStep = useQuizStore((s) => s.nextStep);
  const prevStep = useQuizStore((s) => s.prevStep);
  const heading = usePanelFocus<HTMLHeadingElement>(`rules-${step}`);
  const rule = QUIZ_RULE_STEPS[step];
  if (!rule) return null;

  return (
    <div className="quiz-panel quiz-rules">
      <div className="quiz-panel__body">
        <div className="quiz-panel__top">
          <p className="quiz-chip">Thể lệ · Bước {step + 1}/8</p>
          {tools}
        </div>
        <h2 ref={heading} tabIndex={-1} className="quiz-panel__title">
          {rule.title}
        </h2>
        <p className="quiz-rules__text">{rule.body}</p>
      </div>
      <div className="quiz-panel__foot">
        <Button variant="ghost" onClick={onExit}>
          Thoát
        </Button>
        <span className="quiz-panel__gap" />
        {step > 0 && (
          <Button variant="outline" onClick={prevStep}>
            Trước
          </Button>
        )}
        <Button onClick={nextStep}>Tiếp</Button>
      </div>
    </div>
  );
}
