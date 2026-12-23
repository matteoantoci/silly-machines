import { Points } from '../stage/Points';
import { after } from './moments';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

const CUE_SECONDS = 3.2;

interface LastLevelCueProps {
  readonly stage: StageHandle;
  readonly onDone: () => void;
}

export const LastLevelCue = (props: LastLevelCueProps): JSX.Element => {
  after(CUE_SECONDS, () => props.onDone());
  return (
    <div class="last-level-cue">
      <Points stage={props.stage}>
        <svg class="sunset" viewBox="0 0 844 390">
          <circle cx="422" cy="236" r="138" fill="#ffd9a0" opacity="0.5" />
          <circle cx="422" cy="236" r="104" fill="#ff8a4c" />
          <path d="M-1000 1400 V300 Q-300 250 0 280 Q422 220 844 280 Q1200 250 1844 300 V1400 Z" fill="#7f9b58" />
        </svg>
      </Points>
    </div>
  );
};
