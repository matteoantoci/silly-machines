import { render } from '@solidjs/web';
import { startPhysics } from './model/run';
import { installSound } from './sound';
import { App } from './ui/App';

const root = document.getElementById('app');
if (!root) {
  throw new Error('index.html has no #app element.');
}
const playCue = installSound();
await startPhysics();
render(() => <App onCue={playCue} />, root);
