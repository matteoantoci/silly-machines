import { AnyLevel } from './AnyLevel';
import { Credits } from './Credits';
import { MakeCode } from './MakeCode';
import { Offline } from './Offline';
import { PlaySessions } from './PlaySessions';
import { Reset } from './Reset';
import { RestoreCode } from './RestoreCode';
import { Sound } from './Sound';
import { SpeedSwitch } from './SpeedSwitch';
import type { ProgressStore } from '../../shell/progress';
import type { SoundSwitches } from '../../shell/switches';
import type { Routes } from '../routes';
import type { SessionController } from '../session/controller';
import type { JSX } from '@solidjs/web';

export interface ParentTools {
  readonly progress: ProgressStore;
  readonly routes: Routes;
  readonly session: SessionController;
  readonly switches: SoundSwitches;
  readonly isSpeedShown: boolean;
  readonly onShowSpeed: (isShown: boolean) => void;
}

export const PARENT_SECTIONS: readonly ((props: ParentTools) => JSX.Element)[] = [
  PlaySessions,
  Sound,
  AnyLevel,
  Offline,
  SpeedSwitch,
  MakeCode,
  RestoreCode,
  Reset,
  Credits,
];
