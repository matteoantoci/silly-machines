import { render } from '@solidjs/web';
import { LEVELS } from './model/levels';
import { startPhysics } from './model/run';
import { onHide } from './shell/hide';
import { browserTexts, openProgress } from './shell/progress';
import { installSound } from './sound';
import { App } from './ui/App';
import { createRoutes } from './ui/routes';

const root = document.getElementById('app');
if (!root) {
  throw new Error('index.html has no #app element.');
}
const playCue = installSound();
await startPhysics();
const progress = openProgress(browserTexts, LEVELS);
onHide(progress.save);
const routes = createRoutes(progress);
render(() => <App routes={routes} progress={progress} onCue={playCue} />, root);
