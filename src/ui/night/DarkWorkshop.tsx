import { PICTURE_FILES } from '../art/files';
import { lookOf } from '../look/look';
import { ROOM } from '../look/workshop';
import { Points } from '../stage/Points';
import { ShutDoors } from '../workshop/Doors';
import { Room } from '../workshop/Room';
import type { PlaceProgress } from '../../model/level-buttons';
import type { StageHandle } from '../stage/Stage';
import type { NightScene } from './goodbye-motion';
import type { JSX } from '@solidjs/web';

interface DarkWorkshopProps {
  readonly stage: StageHandle;
  readonly places: readonly PlaceProgress[];
  readonly professor: JSX.Element;
  readonly isBedInTheClip?: boolean;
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

export const DarkWorkshop = (props: DarkWorkshopProps): JSX.Element => {
  const dark = (): number => props.lamps.filter((isOn) => !isOn).length / props.lamps.length;
  return (
    <>
      <Points stage={props.stage}>
        <Room
          professor={props.professor}
          sky={props.sky}
          lamps={props.lamps}
          isBedInTheClip={props.isBedInTheClip === true}
        >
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
