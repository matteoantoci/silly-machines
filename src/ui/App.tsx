import { createSignal, Match, Show, Switch } from 'solid-js';
import { levelButtons, placesOf } from '../model/level-buttons';
import { LEVELS } from '../model/levels';
import { newParts } from '../model/progress';
import { LevelRoute } from './level/LevelRoute';
import { NewParts } from './new-part/NewParts';
import { ParentArea } from './parent/ParentArea';
import { PlaceScreen } from './place/PlaceScreen';
import { SpeedReadout } from './readout/SpeedReadout';
import { Stage, type StageHandle } from './stage/Stage';
import { Workshop } from './workshop/Workshop';
import type { Cue } from '../model/cue';
import type { ProgressStore } from '../shell/progress';
import type { Routes, Screen } from './routes';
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
  readonly onCue: (cue: Cue) => void;
}

interface ScreenProps<Name extends Screen['name']> extends AppProps {
  readonly screen: Shown<Name>;
  readonly stage: StageHandle;
  readonly go: (open: () => void) => void;
}

const PlaceRoute = (props: ScreenProps<'place'>): JSX.Element => {
  const { routes, progress, screen, go } = props;
  const { place, newFace } = screen;
  return (
    <PlaceScreen
      place={place}
      buttons={levelButtons(LEVELS, place, progress.now().finished)}
      newFace={newFace}
      stage={props.stage}
      onOpen={(level) => go(() => routes.openLevel(place, level))}
      onBack={() => go(routes.openWorkshop)}
    />
  );
};

const ChildLevel = (props: ScreenProps<'level'>): JSX.Element => {
  const { routes, progress, screen, go } = props;
  const { place, level } = screen;
  const parts = newParts(level, progress.now());
  return (
    <NewParts parts={parts} stage={props.stage} onCue={props.onCue} onSeen={routes.seePart}>
      <LevelRoute
        level={level}
        placement={progress.now().placements[level.id] ?? []}
        stage={props.stage}
        onCue={props.onCue}
        onPlacement={(placement) => routes.keepParts(level, placement)}
        onWin={() => routes.finish(level)}
        onLeave={() => go(() => routes.openPlace(place))}
      />
    </NewParts>
  );
};

const ParentLevel = (props: ScreenProps<'level'>): JSX.Element => (
  <LevelRoute
    level={props.screen.level}
    placement={[]}
    stage={props.stage}
    onCue={props.onCue}
    onPlacement={ignore}
    onWin={ignore}
    onLeave={() => props.go(props.routes.closeAnyLevel)}
  />
);

const OpenLevel = (props: ScreenProps<'level'>): JSX.Element =>
  props.screen.openedBy === 'parent' ? <ParentLevel {...props} /> : <ChildLevel {...props} />;

export const App = (props: AppProps): JSX.Element => {
  const { routes } = props;
  const [isSpeedShown, setIsSpeedShown] = createSignal(false);
  const shown = <Name extends Screen['name']>(name: Name): Shown<Name> | null => only(routes.screen(), name);
  const go = (open: () => void): void => {
    props.onCue(TAP);
    open();
  };
  const screens = (stage: StageHandle): JSX.Element => (
    <Switch>
      <Match when={shown('workshop')}>
        <Workshop
          places={placesOf(LEVELS)}
          stage={stage}
          onOpen={(place) => go(() => routes.openPlace(place))}
          onParent={routes.openParentArea}
        />
      </Match>
      <Match when={shown('place')} keyed>
        {(screen) => <PlaceRoute {...props} screen={screen} stage={stage} go={go} />}
      </Match>
      <Match when={shown('level')} keyed>
        {(screen) => <OpenLevel {...props} screen={screen} stage={stage} go={go} />}
      </Match>
      <Match when={shown('parent')} keyed>
        {({ startsAtLevels }) => (
          <ParentArea
            {...props}
            startsAtLevels={startsAtLevels}
            isSpeedShown={isSpeedShown()}
            onShowSpeed={setIsSpeedShown}
            onDone={routes.openWorkshop}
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
