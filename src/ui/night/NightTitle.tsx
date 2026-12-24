import { createEffect, createSignal, onCleanup, onSettled, Show } from 'solid-js';
import { onHide } from '../../shell/hide';
import { openUpdateWindow } from '../../shell/update';
import { ParentEntry } from '../parent/ParentEntry';
import { ASLEEP } from '../professor/pose';
import { BREATH_SECONDS, secondsUntilABreath } from './breath';
import { DarkWorkshop } from './DarkWorkshop';
import { Sky } from './Sky';
import { SleepyProfessor } from './SleepyProfessor';
import { Snore } from './Snore';
import { createSnores } from './snores';
import type { PlayCue } from '../../model/cue';
import type { PlaceProgress } from '../../model/level-buttons';
import type { StageHandle } from '../stage/Stage';
import type { NightScene } from './goodbye-motion';
import type { JSX } from '@solidjs/web';
import type { Accessor } from 'solid-js';

const STIR_MS = 1600;
const FIRST_FRAME_MS = 50;
const LAMPS_ON: NightScene['lamps'] = [true, true];
const LAMPS_OFF: NightScene['lamps'] = [false, false];

interface NightTitleProps {
  readonly stage: StageHandle;
  readonly places: readonly PlaceProgress[];
  readonly fadesIn: boolean;
  readonly isReadyToWake: boolean;
  readonly onCue: PlayCue;
  readonly onWake: () => void;
  readonly onParent: () => void;
}

const createStir = (): { readonly isStirring: Accessor<boolean>; readonly stir: () => void } => {
  const [isStirring, setIsStirring] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));
  return {
    isStirring,
    stir: () => {
      if (!isStirring()) {
        setIsStirring(true);
        timer = setTimeout(() => setIsStirring(false), STIR_MS);
      }
    },
  };
};

const createLampFade = (fadesIn: boolean): Accessor<boolean> => {
  const [isDark, setIsDark] = createSignal(!fadesIn);
  onSettled(() => {
    const timer = setTimeout(setIsDark, FIRST_FRAME_MS, true);
    return () => clearTimeout(timer);
  });
  return isDark;
};

const createNightSnores = (props: NightTitleProps): (() => void) => {
  const { start, stop } = createSnores(props.onCue);
  onSettled(() => onHide(stop));
  createEffect(
    () => props.isReadyToWake,
    (isReady) => {
      if (!isReady) {
        start();
      }
      return stop;
    }
  );
  return start;
};

const SunOnTheBed = (): JSX.Element => (
  <svg class="sun-on-the-bed" viewBox="0 0 844 390">
    <radialGradient id="sunlight">
      <stop offset="0.45" stop-color="#ffd24a" stop-opacity="0.85" />
      <stop offset="0.75" stop-color="#ffd76a" stop-opacity="0.3" />
      <stop offset="1" stop-color="#ffd76a" stop-opacity="0" />
    </radialGradient>
    <ellipse cx="92" cy="258" rx="128" ry="98" fill="url(#sunlight)" />
  </svg>
);

export const NightTitle = (props: NightTitleProps): JSX.Element => {
  const { stage, places, fadesIn } = props;
  onSettled(openUpdateWindow);
  const { isStirring, stir } = createStir();
  const isDark = createLampFade(fadesIn);
  const snore = createNightSnores(props);
  const touch = (): void => {
    if (props.isReadyToWake) {
      props.onWake();
      return;
    }
    stir();
    snore();
  };
  return (
    <div
      class={{ 'night-title': true, ready: props.isReadyToWake, stirs: isStirring(), falls: fadesIn }}
      style={{ '--breath-delay': `${secondsUntilABreath() - BREATH_SECONDS}s` }}
    >
      <DarkWorkshop
        stage={stage}
        places={places}
        professor={<SleepyProfessor pose={ASLEEP} breath={0} />}
        lamps={isDark() ? LAMPS_OFF : LAMPS_ON}
        isDawn={props.isReadyToWake}
        sky={
          <>
            <Sky name="night" isShown={isDark()} />
            <Sky name="dawn" isShown={props.isReadyToWake} />
          </>
        }
        behindTheBed={
          <Show when={props.isReadyToWake}>
            <SunOnTheBed />
          </Show>
        }
      >
        <Show when={!props.isReadyToWake}>
          <Snore />
        </Show>
        <button type="button" class="bedside" onPointerDown={touch} />
      </DarkWorkshop>
      <ParentEntry stage={stage} onPass={props.onParent} />
    </div>
  );
};
