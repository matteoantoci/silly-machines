import { BOTH_LAMPS_ON, type Lamps } from '../look/workshop';
import type { Picture } from '../professor/clips';
import type { ProfessorPose } from '../professor/pose';
import type { DoorKeeper } from './door-keeper';
import type { JSX } from '@solidjs/web';

export type SkyName = 'sunset' | 'night' | 'dawn';

export interface RoomView {
  readonly name: 'workshop' | 'workshop-goodbye' | 'workshop-wake-up' | 'night-title';
  readonly states?: () => Readonly<Record<string, boolean>>;
  readonly style?: JSX.CSSProperties;
  readonly pose: () => ProfessorPose;
  readonly breath?: () => number;
  readonly picture?: () => Picture | null;
  readonly clip?: JSX.Element;
  readonly lamps?: () => Lamps;
  readonly skies?: () => readonly SkyName[];
  readonly isDawn?: () => boolean;
  readonly keeper?: DoorKeeper;
  readonly inTheDark?: JSX.Element;
  readonly parentEntry?: JSX.Element;
  readonly onTouch?: (touch: PointerEvent) => void;
}

export const lampsOf = ({ lamps }: RoomView): Lamps => lamps?.() ?? BOTH_LAMPS_ON;

export const darknessOf = (view: RoomView): number => lampsOf(view).filter((isOn) => !isOn).length / 2;
