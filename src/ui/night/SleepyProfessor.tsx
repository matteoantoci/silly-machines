import { Show } from 'solid-js';
import { BLANKET } from '../look/workshop';
import { Professor } from '../professor/Professor';
import { Layer } from '../workshop/Layer';
import type { ProfessorPose } from '../professor/pose';
import type { JSX } from '@solidjs/web';

const RISE = 1.5;
const SWELL = 0.05;

interface SleepyProfessorProps {
  readonly pose: ProfessorPose;
  readonly breath: number;
}

export const SleepyProfessor = (props: SleepyProfessorProps): JSX.Element => (
  <>
    <div class="sleeper" style={{ translate: `0 ${-RISE * props.breath}px` }}>
      <Professor pose={props.pose} />
    </div>
    <Show when={props.pose.isInBed}>
      <div class="blanket-bump" style={{ transform: `scaleY(${1 + SWELL * props.breath})` }}>
        <Layer name="blanket" look={BLANKET} />
      </div>
    </Show>
  </>
);
