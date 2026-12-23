import type { SunStage, SunStep } from '../../model/session';
import type { JSX } from '@solidjs/web';

export interface SunView {
  readonly stage: SunStage;
  readonly step: SunStep | null;
}

export const Sun = (props: SunView): JSX.Element => (
  <div class={{ sky: true, [`from-${props.step?.from ?? props.stage}`]: true }} data-sun={props.stage}>
    <div class={{ evening: true, sinks: props.step !== null }} />
    <div class="over-the-wall">
      <div class={{ sun: true, sinks: props.step !== null }} />
    </div>
  </div>
);
