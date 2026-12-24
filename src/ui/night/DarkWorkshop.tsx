import { Show } from 'solid-js';
import { PICTURE_FILES } from '../art/files';
import { lookOf } from '../look/look';
import { BLANKET, ROOM } from '../look/workshop';
import { Professor } from '../professor/Professor';
import { Points } from '../stage/Points';
import { ShutDoors } from '../workshop/Doors';
import { Layer } from '../workshop/Layer';
import { Room } from '../workshop/Room';
import type { Place } from '../../model/level';
import type { ProfessorPose } from '../professor/pose';
import type { StageHandle } from '../stage/Stage';
import type { NightScene } from './goodbye-motion';
import type { JSX } from '@solidjs/web';

interface DarkWorkshopProps {
  readonly stage: StageHandle;
  readonly places: readonly Place[];
  readonly pose: ProfessorPose;
  readonly lamps: NightScene['lamps'];
  readonly isDawn: boolean;
  readonly sky: JSX.Element;
  readonly behindTheBed?: JSX.Element;
  readonly children?: JSX.Element;
}

const CLEAR_WINDOW = `url("${lookOf(PICTURE_FILES, ROOM.picture)}")`;

const Darkness = (props: { readonly name: string; readonly share: number }): JSX.Element => (
  <div class={`darkness ${props.name}`} style={{ 'mask-image': CLEAR_WINDOW, opacity: props.share }} />
);

const ProfessorAndBlanket = (props: { readonly pose: ProfessorPose }): JSX.Element => (
  <>
    <Professor pose={props.pose} />
    <Show when={props.pose.tuck > 0}>
      <div class="blanket-bump" style={{ transform: `scaleY(${1 - props.pose.squash})` }}>
        <Layer name="blanket" look={BLANKET} />
      </div>
    </Show>
  </>
);

export const DarkWorkshop = (props: DarkWorkshopProps): JSX.Element => {
  const dark = (): number => props.lamps.filter((isOn) => !isOn).length / props.lamps.length;
  return (
    <>
      <Points stage={props.stage}>
        <Room professor={<ProfessorAndBlanket pose={props.pose} />} sky={props.sky} lamps={props.lamps}>
          <ShutDoors places={props.places} isShown={dark() < 1} />
          {props.behindTheBed}
        </Room>
      </Points>
      <Darkness name="moonlight" share={props.isDawn ? 0 : dark()} />
      <Darkness name="first-light" share={props.isDawn ? dark() : 0} />
      <Points stage={props.stage}>{props.children}</Points>
    </>
  );
};
