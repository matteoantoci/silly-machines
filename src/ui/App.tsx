import { Match, Switch } from 'solid-js';
import { levelButtons, placesOf } from '../model/level-buttons';
import { LEVELS } from '../model/levels';
import { LevelRoute } from './level/LevelRoute';
import { PlaceScreen } from './place/PlaceScreen';
import { SpeedReadout } from './readout/SpeedReadout';
import { Stage } from './stage/Stage';
import { Workshop } from './workshop/Workshop';
import type { Cue } from '../model/cue';
import type { ProgressStore } from '../shell/progress';
import type { Routes, Screen } from './routes';
import type { JSX } from '@solidjs/web';

const TAP: Cue = { at: 0, sound: 'pop' };

type Shown<Name extends Screen['name']> = Extract<Screen, { name: Name }>;

const isShown = <Name extends Screen['name']>(screen: Screen, name: Name): screen is Shown<Name> =>
  screen.name === name;

interface AppProps {
  readonly routes: Routes;
  readonly progress: ProgressStore;
  readonly onCue: (cue: Cue) => void;
}

export const App = (props: AppProps): JSX.Element => {
  const { routes, progress } = props;
  const shown = <Name extends Screen['name']>(name: Name): Shown<Name> | null => {
    const screen = routes.screen();
    return isShown(screen, name) ? screen : null;
  };
  const go = (open: () => void): void => {
    props.onCue(TAP);
    open();
  };
  return (
    <Stage takesTouch={routes.takesTouch}>
      {(stage) => (
        <>
          <Switch>
            <Match when={shown('workshop')}>
              <Workshop places={placesOf(LEVELS)} stage={stage} onOpen={(place) => go(() => routes.openPlace(place))} />
            </Match>
            <Match when={shown('place')} keyed>
              {({ place, newFace }) => (
                <PlaceScreen
                  place={place}
                  buttons={levelButtons(LEVELS, place, progress.now().finished)}
                  newFace={newFace}
                  stage={stage}
                  onOpen={(level) => go(() => routes.openLevel(place, level))}
                  onBack={() => go(routes.openWorkshop)}
                />
              )}
            </Match>
            <Match when={shown('level')} keyed>
              {({ place, level }) => (
                <LevelRoute
                  level={level}
                  placement={progress.now().placements[level.id] ?? []}
                  stage={stage}
                  onCue={props.onCue}
                  onPlacement={(placement) => routes.keepParts(level, placement)}
                  onWin={() => routes.finish(level)}
                  onLeave={() => go(() => routes.openPlace(place))}
                />
              )}
            </Match>
          </Switch>
          <SpeedReadout stage={stage} />
        </>
      )}
    </Stage>
  );
};
