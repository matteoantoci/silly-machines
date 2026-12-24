import { render } from '@solidjs/web';
import { LEVELS } from './model/levels';
import { startPhysics } from './model/run';
import { onHide, onShow } from './shell/hide';
import { playDayOf } from './shell/play-day';
import { openProgress } from './shell/progress';
import { openSessionStore } from './shell/session';
import { openSoundSwitches } from './shell/switches';
import { browserTexts } from './shell/texts';
import { watchUpdates } from './shell/update';
import { installSound } from './sound';
import { App } from './ui/App';
import { keepPictures } from './ui/art/keep';
import { playLoops } from './ui/loops';
import { createRoutes } from './ui/routes';
import { createSession } from './ui/session/controller';

const root = document.getElementById('app');
if (!root) {
  throw new Error('index.html has no #app element.');
}
watchUpdates();
const switches = openSoundSwitches(browserTexts);
const { playCue, music } = installSound(switches);
await startPhysics();
const progress = openProgress(browserTexts, LEVELS);
onHide(progress.save);
const session = createSession({
  clock: { now: () => Date.now(), day: playDayOf },
  timers: window,
  isVisible: document.visibilityState === 'visible',
  store: openSessionStore(browserTexts),
});
onHide(session.hide);
onShow(session.show);
const routes = createRoutes(progress, session, () => performance.now());
render(() => {
  playLoops({ routes, session, music });
  return (
    <App routes={routes} progress={progress} session={session} switches={switches} music={music} onCue={playCue} />
  );
}, root);

keepPictures();
