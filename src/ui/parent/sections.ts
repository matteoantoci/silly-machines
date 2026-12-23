import { AnyLevel } from './AnyLevel';
import { Credits } from './Credits';
import { Offline } from './Offline';
import { Reset } from './Reset';
import { Sound } from './Sound';
import { SpeedSwitch } from './SpeedSwitch';
import type { ProgressStore } from '../../shell/progress';
import type { SoundSwitches } from '../../shell/switches';
import type { Routes } from '../routes';
import type { JSX } from '@solidjs/web';

export interface ParentTools {
  readonly progress: ProgressStore;
  readonly routes: Routes;
  readonly switches: SoundSwitches;
  readonly isSpeedShown: boolean;
  readonly onShowSpeed: (isShown: boolean) => void;
}

export const PARENT_SECTIONS: readonly ((props: ParentTools) => JSX.Element)[] = [
  Sound,
  AnyLevel,
  Offline,
  SpeedSwitch,
  Reset,
  Credits,
];
