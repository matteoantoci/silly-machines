import { createEffect, createSignal, onCleanup, onSettled, Show } from 'solid-js';
import { onHide } from '../../shell/hide';
import { openUpdateWindow } from '../../shell/update';
import { BOTH_LAMPS_ON, type Lamps } from '../look/workshop';
import { ParentEntry } from '../parent/ParentEntry';
import { ASLEEP } from '../professor/pose';
import { BREATH_SECONDS, secondsUntilABreath } from './breath';
import { Snore } from './Snore';
import { createSnores } from './snores';
import type { PlayCue } from '../../model/cue';
import type { StageHandle } from '../stage/Stage';
import type { RoomView } from '../workshop/room-view';
import type { Accessor } from 'solid-js';

const STIR_MS = 1600;
const FIRST_FRAME_MS = 50;
const LAMPS_OFF: Lamps = [false, false];

interface NightTitleProps {
  readonly stage: StageHandle;
  readonly fadesIn: boolean;
  readonly isReadyToWake: Accessor<boolean>;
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
    () => props.isReadyToWake(),
    (isReady) => {
      if (!isReady) {
        start();
      }
      return stop;
    }
  );
  return start;
};

export const createNightTitle = (props: NightTitleProps): RoomView => {
  const { stage, fadesIn } = props;
  onSettled(openUpdateWindow);
  const { isStirring, stir } = createStir();
  const isDark = createLampFade(fadesIn);
  const snore = createNightSnores(props);
  const touch = (): void => {
    if (props.isReadyToWake()) {
      props.onWake();
      return;
    }
    stir();
    snore();
  };
  return {
    name: 'night-title',
    states: () => ({ ready: props.isReadyToWake(), stirs: isStirring(), falls: fadesIn }),
    style: { '--breath-delay': `${secondsUntilABreath() - BREATH_SECONDS}s` },
    pose: () => ASLEEP,
    lamps: () => (isDark() ? LAMPS_OFF : BOTH_LAMPS_ON),
    skies: () => (['night', 'dawn'] as const).filter((sky) => (sky === 'night' ? isDark() : props.isReadyToWake())),
    isDawn: props.isReadyToWake,
    inTheDark: (
      <>
        <Show when={!props.isReadyToWake()}>
          <Snore />
        </Show>
        <button type="button" class="bedside" onPointerDown={touch} />
      </>
    ),
    parentEntry: <ParentEntry stage={stage} onPass={props.onParent} />,
  };
};
