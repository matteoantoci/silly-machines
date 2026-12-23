import { createSignal, Match, Show, Switch } from 'solid-js';
import { levelButtons } from '../model/level-buttons';
import { LEVELS } from '../model/levels';
import { newParts } from '../model/progress';
import { LevelRoute } from './level/LevelRoute';
import { NewParts } from './new-part/NewParts';
import { LastLevelCue } from './night/LastLevelCue';
import { ParentArea } from './parent/ParentArea';
import { PlaceScreen } from './place/PlaceScreen';
import { SpeedReadout } from './readout/SpeedReadout';
import { WorkshopRoute } from './session/WorkshopRoute';
import { Stage, type StageHandle } from './stage/Stage';
import type { Cue } from '../model/cue';
import type { Place } from '../model/level';
import type { ProgressStore } from '../shell/progress';
import type { SoundSwitches } from '../shell/switches';
import type { Music } from '../sound';
import type { Routes, Screen } from './routes';
import type { SessionController } from './session/controller';
import type { JSX } from '@solidjs/web';

const TAP: Cue = { at: 0, sound: 'pop' };

const ignore = (): void => undefined;

type Shown<Name extends Screen['name']> = Extract<Screen, { name: Name }>;

const isShown = <Name extends Screen['name']>(screen: Screen, name: Name): screen is Shown<Name> =>
  screen.name === name;

const only = <Name extends Screen['name']>(screen: Screen, name: Name): Shown<Name> | null =>
  isShown(screen, name) ? screen : null;

interface AppProps {
  readonly routes: Routes;
  readonly progress: ProgressStore;
  readonly session: SessionController;
  readonly switches: SoundSwitches;
  readonly music: Music;
  readonly onCue: (cue: Cue) => void;
}

interface ScreenProps<Name extends Screen['name']> extends AppProps {
  readonly screen: Shown<Name>;
  readonly stage: StageHandle;
  readonly openWithTap: (open: () => void) => void;
}

const PlaceRoute = (props: ScreenProps<'place'>): JSX.Element => {
  const { routes, progress, screen, openWithTap } = props;
  const { place, newFace, sun } = screen;
  return (
    <PlaceScreen
      place={place}
      buttons={levelButtons(LEVELS, place, progress.now().finished)}
      newFace={newFace}
      sun={sun}
      stage={props.stage}
      onOpen={(level) => openWithTap(() => routes.openLevel(place, level))}
      onBack={() => openWithTap(routes.openWorkshop)}
    />
  );
};

const ChildLevel = (props: ScreenProps<'level'>): JSX.Element => {
  const { routes, progress, screen, openWithTap } = props;
  const { place, level, isLast } = screen;
  const [isCueShown, setIsCueShown] = createSignal(isLast);
  return (
    <Show when={!isCueShown()} fallback={<LastLevelCue stage={props.stage} onDone={() => setIsCueShown(false)} />}>
      <NewParts parts={newParts(level, progress.now())} stage={props.stage} onCue={props.onCue} onSeen={routes.seePart}>
        <LevelRoute
          level={level}
          placement={progress.now().placements[level.id] ?? []}
          isLast={isLast}
          stage={props.stage}
          onCue={props.onCue}
          onPlacement={(placement) => routes.keepParts(level, placement)}
          onPhase={routes.changePhase}
          onPress={routes.press}
          onRunning={props.music.setRunning}
          onWin={() => routes.finish(level)}
          onLeave={() => openWithTap(() => routes.leaveLevel(place))}
        />
      </NewParts>
    </Show>
  );
};

const ParentLevel = (props: ScreenProps<'level'>): JSX.Element => (
  <LevelRoute
    level={props.screen.level}
    placement={[]}
    isLast={false}
    stage={props.stage}
    onCue={props.onCue}
    onPlacement={ignore}
    onPhase={ignore}
    onPress={ignore}
    onRunning={props.music.setRunning}
    onWin={ignore}
    onLeave={() => props.openWithTap(props.routes.closeAnyLevel)}
  />
);

const OpenLevel = (props: ScreenProps<'level'>): JSX.Element =>
  props.screen.openedBy === 'parent' ? <ParentLevel {...props} /> : <ChildLevel {...props} />;

export const App = (props: AppProps): JSX.Element => {
  const { routes } = props;
  const [isSpeedShown, setIsSpeedShown] = createSignal(false);
  const shown = <Name extends Screen['name']>(name: Name): Shown<Name> | null => only(routes.screen(), name);
  const openWithTap = (open: () => void): void => {
    props.onCue(TAP);
    open();
  };
  const openPlace = (place: Place): void => openWithTap(() => routes.openPlace(place));
  const screens = (stage: StageHandle): JSX.Element => (
    <Switch>
      <Match when={shown('workshop')}>
        <WorkshopRoute routes={routes} session={props.session} stage={stage} onOpen={openPlace} onCue={props.onCue} />
      </Match>
      <Match when={shown('place')} keyed>
        {(screen) => <PlaceRoute {...props} screen={screen} stage={stage} openWithTap={openWithTap} />}
      </Match>
      <Match when={shown('level')} keyed>
        {(screen) => <OpenLevel {...props} screen={screen} stage={stage} openWithTap={openWithTap} />}
      </Match>
      <Match when={shown('parent')} keyed>
        {({ startsAtLevels }) => (
          <ParentArea
            {...props}
            startsAtLevels={startsAtLevels}
            isSpeedShown={isSpeedShown()}
            onShowSpeed={setIsSpeedShown}
            onDone={routes.closeParentArea}
          />
        )}
      </Match>
    </Switch>
  );
  return (
    <Stage takesTouch={routes.takesTouch}>
      {(stage) => (
        <>
          {screens(stage)}
          <Show when={isSpeedShown() && !shown('parent')}>
            <SpeedReadout />
          </Show>
        </>
      )}
    </Stage>
  );
};
