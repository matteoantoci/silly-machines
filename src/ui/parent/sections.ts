import { AnyLevel } from './AnyLevel';
import { Credits } from './Credits';
import { MakeCode } from './MakeCode';
import { Offline } from './Offline';
import { Reset } from './Reset';
import { RestoreCode } from './RestoreCode';
import { SpeedSwitch } from './SpeedSwitch';
import type { ProgressStore } from '../../shell/progress';
import type { Routes } from '../routes';
import type { JSX } from '@solidjs/web';

export interface ParentTools {
  readonly progress: ProgressStore;
  readonly routes: Routes;
  readonly isSpeedShown: boolean;
  readonly onShowSpeed: (isShown: boolean) => void;
}

export const PARENT_SECTIONS: readonly ((props: ParentTools) => JSX.Element)[] = [
  AnyLevel,
  Offline,
  SpeedSwitch,
  MakeCode,
  RestoreCode,
  Reset,
  Credits,
];
