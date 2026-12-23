import { render } from '@solidjs/web';
import { LEVELS } from './model/levels';
import { startPhysics } from './model/run';
import { onHide } from './shell/hide';
import { browserTexts, openProgress } from './shell/progress';
import { openSoundSwitches } from './shell/switches';
import { watchUpdates } from './shell/update';
import { installSound } from './sound';
import { App } from './ui/App';
import { playLoops } from './ui/loops';
import { createRoutes } from './ui/routes';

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
const routes = createRoutes(progress, () => performance.now());
render(() => {
  playLoops(routes, music);
  return <App routes={routes} progress={progress} switches={switches} music={music} onCue={playCue} />;
}, root);
