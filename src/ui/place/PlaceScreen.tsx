import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { PICTURE_FILES } from '../art/files';
import { ArrowButton } from '../buttons/ArrowButton';
import { EYES_AHEAD, type EyesPose } from '../buttons/eyes';
import { Face } from '../buttons/Face';
import { startClock } from '../level/clock';
import { lookOf } from '../look/look';
import { PLACE_LOOKS, type PlaceLook } from '../look/places';
import { Points } from '../stage/Points';
import { faceTurnAt } from './face-motion';
import { Flag } from './Flag';
import { Sun, type SunView } from './Sun';
import type { Level, LevelId, Place } from '../../model/level';
import type { LevelButton } from '../../model/level-buttons';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

const FACE_SIZE = 104;

interface NumberButtonProps {
  readonly button: LevelButton;
  readonly isNew: boolean;
  readonly eyes: EyesPose;
  readonly onOpen: (level: Level) => void;
}

const NumberButton = (props: NumberButtonProps): JSX.Element => {
  const open = (): void => {
    const { level, state } = props.button;
    if (level && state !== 'locked') {
      props.onOpen(level);
    }
  };
  const finished = (): Level | null => (props.button.state === 'finished' ? props.button.level : null);
  return (
    <button
      type="button"
      class={{ number: true, [props.button.state]: true, next: props.button.isNext, new: props.isNew }}
      data-number={props.button.number}
      onPointerDown={open}
    >
      <Show when={finished()}>
        {(level) => <Face character={level().character} size={FACE_SIZE} eyes={props.eyes} />}
      </Show>
      <b>{props.button.number}</b>
    </button>
  );
};

const Outside = (props: { readonly place: Place; readonly layer: keyof PlaceLook['outside'] }): JSX.Element => (
  <img
    class="outside"
    src={lookOf(PICTURE_FILES, lookOf(PLACE_LOOKS, props.place).outside[props.layer])}
    alt=""
    decoding="sync"
  />
);

interface PlaceScreenProps {
  readonly place: Place;
  readonly buttons: readonly LevelButton[];
  readonly newFace: LevelId | null;
  readonly sun: SunView;
  readonly stage: StageHandle;
  readonly onOpen: (level: Level) => void;
  readonly onBack: () => void;
}

const watchFaces = (buttons: readonly LevelButton[]): ((button: LevelButton) => EyesPose) => {
  const finished = buttons.filter(({ state }) => state === 'finished').map(({ number }) => number);
  const [now, setNow] = createSignal(0);
  onSettled(() => startClock(setNow).stop);
  const turn = createMemo(() => faceTurnAt(now(), finished.length));
  return ({ number }) => {
    const { face, eyes } = turn();
    return face !== null && finished[face] === number ? eyes : EYES_AHEAD;
  };
};

export const PlaceScreen = (props: PlaceScreenProps): JSX.Element => {
  const eyesOf = watchFaces(props.buttons);
  return (
    <div class="place" data-place={props.place}>
      <Points stage={props.stage}>
        <Outside place={props.place} layer="sky" />
        <Sun {...props.sun} />
        <Show when={lookOf(PLACE_LOOKS, props.place).flag}>{(flag) => <Flag look={flag()} />}</Show>
        <Outside place={props.place} layer="wall" />
        <ArrowButton kind="back" onPress={props.onBack} />
        <div class="numbers">
          <For each={props.buttons}>
            {(button) => (
              <NumberButton
                button={button}
                isNew={button.level !== null && button.level.id === props.newFace}
                eyes={eyesOf(button)}
                onOpen={props.onOpen}
              />
            )}
          </For>
        </div>
      </Points>
    </div>
  );
};
