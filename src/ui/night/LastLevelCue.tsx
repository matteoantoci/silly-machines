import { createMemo } from 'solid-js';
import { Professor } from '../professor/Professor';
import { playScene } from '../scene';
import { Points } from '../stage/Points';
import { SUNSET_SECONDS, sunsetAt } from './sunset-motion';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

const SINKS = 92;

interface LastLevelCueProps {
  readonly stage: StageHandle;
  readonly onDone: () => void;
}

const Sun = (): JSX.Element => (
  <>
    <radialGradient id="glow">
      <stop offset="0.35" stop-color="#ffe2a6" stop-opacity="0.9" />
      <stop offset="0.6" stop-color="#ffd79a" stop-opacity="0.45" />
      <stop offset="0.85" stop-color="#ffd08f" stop-opacity="0.08" />
      <stop offset="1" stop-color="#ffd08f" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="disc" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffb24d" />
      <stop offset="1" stop-color="#ff7a45" />
    </linearGradient>
    <circle cx="500" cy="150" r="230" fill="url(#glow)" />
    <circle cx="500" cy="150" r="84" fill="url(#disc)" />
  </>
);

const SunsetHills = (): JSX.Element => (
  <>
    <linearGradient id="near-hill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8fa05c" />
      <stop offset="0.12" stop-color="#76894c" />
    </linearGradient>
    <path d="M-1000 1400 V270 Q-300 210 60 248 T560 226 T1000 238 T1844 250 V1400 Z" fill="#d9a873" />
    <path d="M-1000 1400 V290 Q-200 240 180 280 T760 262 T1844 280 V1400 Z" fill="#b3a065" />
    <path d="M-1000 1400 V350 Q-200 330 212 318 Q520 312 844 344 T1844 350 V1400 Z" fill="url(#near-hill)" />
  </>
);

export const LastLevelCue = (props: LastLevelCueProps): JSX.Element => {
  const time = playScene({ seconds: SUNSET_SECONDS, onDone: props.onDone });
  const sunset = createMemo(() => sunsetAt(time()));
  return (
    <div class="last-level-cue">
      <Points stage={props.stage}>
        <svg class="sunset" viewBox="0 0 844 390">
          <g transform={`translate(0 ${SINKS * sunset().sunk})`}>
            <Sun />
          </g>
          <SunsetHills />
        </svg>
        <div class="on-the-hill">
          <Professor pose={sunset().pose} />
        </div>
      </Points>
    </div>
  );
};
