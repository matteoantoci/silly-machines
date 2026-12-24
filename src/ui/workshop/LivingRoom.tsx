import { For, Show } from 'solid-js';
import { showsTheBed } from '../look/professor';
import { BED, LAMP_LIGHTS, ROOM, WINDOW_VIEW } from '../look/workshop';
import { Darkness } from '../night/Darkness';
import { Sky } from '../night/Sky';
import { SleepyProfessor } from '../night/SleepyProfessor';
import { SunOnTheBed } from '../night/SunOnTheBed';
import { Points } from '../stage/Points';
import { Doors } from './Doors';
import { Layer } from './Layer';
import { darknessOf, lampsOf, type RoomView, type SkyName } from './room-view';
import { Sign } from './Sign';
import type { PlaceProgress } from '../../model/level-buttons';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

const SKIES: readonly SkyName[] = ['sunset', 'night', 'dawn'];

interface LivingRoomProps {
  readonly view: RoomView;
  readonly places: readonly PlaceProgress[];
  readonly stage: StageHandle;
}

const isInANightScene = ({ view }: LivingRoomProps): boolean => view.name !== 'workshop';

const Walls = (props: LivingRoomProps): JSX.Element => (
  <>
    <Layer name="window-view" look={WINDOW_VIEW} />
    <Show when={isInANightScene(props)}>
      <For each={SKIES}>{(name) => <Sky name={name} isShown={props.view.skies?.().includes(name) === true} />}</For>
    </Show>
    <Layer name="room" look={ROOM} />
    <For each={LAMP_LIGHTS}>
      {(light, index) => (
        <Layer name={lampsOf(props.view)[index()] === true ? 'lamp-light' : 'lamp-light off'} look={light} />
      )}
    </For>
  </>
);

const ProfessorAndBed = (props: LivingRoomProps): JSX.Element => {
  const clip = (): ReturnType<NonNullable<RoomView['picture']>> => props.view.picture?.() ?? null;
  return (
    <>
      <Layer name={showsTheBed(clip()?.clip) ? 'bed in-the-clip' : 'bed'} look={BED} />
      <div style={{ visibility: clip() ? 'hidden' : 'visible' }}>
        <SleepyProfessor pose={props.view.pose()} breath={props.view.breath?.() ?? 0} />
      </div>
      {props.view.clip}
    </>
  );
};

export const LivingRoom = (props: LivingRoomProps): JSX.Element => {
  const dark = (): number => darknessOf(props.view);
  const isDawn = (): boolean => props.view.isDawn?.() === true;
  return (
    <div
      class={['living-room', props.view.name, props.view.states?.()]}
      style={props.view.style}
      onPointerDown={(touch) => props.view.onTouch?.(touch)}
    >
      <Points stage={props.stage}>
        <Walls {...props} />
        <Doors places={props.places} isShown={dark() < 1} keeper={props.view.keeper} />
        <Show when={isInANightScene(props)}>
          <SunOnTheBed />
        </Show>
        <ProfessorAndBed {...props} />
      </Points>
      <Show when={isInANightScene(props)}>
        <Darkness name="moonlight" view={props.stage.view()} share={isDawn() ? 0 : dark()} />
        <Darkness name="first-light" view={props.stage.view()} share={isDawn() ? dark() : 0} />
      </Show>
      <Points stage={props.stage}>
        <Sign dark={dark()} />
        {props.view.inTheDark}
      </Points>
      {props.view.parentEntry}
    </div>
  );
};
