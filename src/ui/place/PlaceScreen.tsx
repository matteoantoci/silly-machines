import { createEffect, createMemo, createSignal, For, Show, type Accessor } from 'solid-js';
import { hasNext, type LevelButton, type LevelPage } from '../../model/level-buttons';
import { PICTURE_FILES } from '../art/files';
import { ArrowButton } from '../buttons/ArrowButton';
import { EYES_AHEAD, type EyesPose } from '../buttons/eyes';
import { Face } from '../buttons/Face';
import { PageArrow } from '../buttons/PageArrow';
import { startClock } from '../level/clock';
import { lookOf } from '../look/look';
import { PLACE_LOOKS, type PlaceLook } from '../look/places';
import { Points } from '../stage/Points';
import { CastleWindow } from './CastleWindow';
import { faceTurnAt } from './face-motion';
import { Flag } from './Flag';
import { Sun, type SunView } from './Sun';
import type { Level, LevelId, Place } from '../../model/level';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

const FACE_SIZE = 104;

const windowPicture = ({ id }: Level): string | undefined => PICTURE_FILES[`window-${id}`];

const finishedLevel = ({ level, state }: LevelButton): Level | null => (state === 'finished' ? level : null);

interface FinishedLookProps {
  readonly level: Level;
  readonly eyes: EyesPose;
}

const FinishedLook = (props: FinishedLookProps): JSX.Element => (
  <Show
    when={windowPicture(props.level)}
    fallback={<Face character={props.level.character} size={FACE_SIZE} eyes={props.eyes} />}
  >
    {(picture) => <CastleWindow picture={picture()} />}
  </Show>
);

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
  return (
    <button
      type="button"
      class={{ number: true, [props.button.state]: true, next: props.button.isNext, new: props.isNew }}
      data-number={props.button.number}
      onPointerDown={open}
    >
      <Show when={finishedLevel(props.button)}>{(level) => <FinishedLook level={level()} eyes={props.eyes} />}</Show>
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
  readonly pages: readonly LevelPage[];
  readonly firstPage: number;
  readonly newFinished: LevelId | null;
  readonly sun: SunView;
  readonly stage: StageHandle;
  readonly onOpen: (level: Level) => void;
  readonly onTurn: (turn: () => void) => void;
  readonly onBack: () => void;
}

const hasFace = (button: LevelButton): boolean => {
  const level = finishedLevel(button);
  return level !== null && windowPicture(level) === undefined;
};

const watchFaces = (page: Accessor<LevelPage>): ((button: LevelButton) => EyesPose) => {
  const faces = createMemo(() => page().filter(hasFace));
  const [now, setNow] = createSignal(0);
  createEffect(
    () => faces().length > 0,
    (areShown) => (areShown ? startClock(setNow).stop : undefined)
  );
  const turn = createMemo(() => faceTurnAt(now(), faces().length));
  return (button) => {
    const { face, eyes } = turn();
    return face !== null && faces()[face] === button ? eyes : EYES_AHEAD;
  };
};

export const PlaceScreen = (props: PlaceScreenProps): JSX.Element => {
  const [shown, setShown] = createSignal(props.firstPage);
  const [newFinished, setNewFinished] = createSignal(props.newFinished);
  const page = createMemo((): LevelPage => props.pages[shown()] ?? []);
  const eyesOf = watchFaces(page);
  const beside = (step: -1 | 1): LevelPage | undefined => props.pages[shown() + step];
  const turnBy = (step: -1 | 1): void =>
    props.onTurn(() => {
      setNewFinished(null);
      setShown((before) => before + step);
    });
  return (
    <div class="place" data-place={props.place} data-page={shown() + 1}>
      <Points stage={props.stage}>
        <Outside place={props.place} layer="sky" />
        <Sun {...props.sun} />
        <Show when={lookOf(PLACE_LOOKS, props.place).flag}>{(flag) => <Flag look={flag()} />}</Show>
        <Outside place={props.place} layer="wall" />
        <ArrowButton kind="back" onPress={props.onBack} />
        <Show when={beside(-1)}>
          {(before) => <PageArrow side="left" pulses={hasNext(before())} onPress={() => turnBy(-1)} />}
        </Show>
        <Show when={beside(1)}>
          {(after) => <PageArrow side="right" pulses={hasNext(after())} onPress={() => turnBy(1)} />}
        </Show>
        <div class="numbers">
          <For each={page()}>
            {(button) => (
              <NumberButton
                button={button}
                isNew={button.level !== null && button.level.id === newFinished()}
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
