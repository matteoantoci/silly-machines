import { render } from '@solidjs/web';
import { startPhysics } from './model/run';
import { App } from './ui/App';

const root = document.getElementById('app');
if (!root) {
  throw new Error('index.html has no #app element.');
}
await startPhysics();
render(() => <App />, root);
