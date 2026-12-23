import { createSignal, onSettled, Show } from 'solid-js';
import { isHomeScreenApp, watchOfflineState, type OfflineState } from '../../shell/offline';
import type { JSX } from '@solidjs/web';

const describe = (state: OfflineState): string => {
  if (state.kind === 'not-stored') {
    return 'Not stored: this page has no service worker. The game needs an address with https.';
  }
  if (state.kind === 'no-list') {
    return 'Not complete: the list of files cannot be read. Connect to a network.';
  }
  if (state.kind === 'not-readable') {
    return 'Not complete: the files on this phone cannot be read. The game tries again.';
  }
  if (state.kind === 'not-complete') {
    return `Not complete: ${state.missing} of ${state.files} files are missing. Keep the game open with a network.`;
  }
  return `Complete: all ${state.files} files are on this phone. The game works with no network.`;
};

export const Offline = (): JSX.Element => {
  const [state, setState] = createSignal<OfflineState | null>(null);
  const text = (): string => {
    const known = state();
    return known ? describe(known) : 'Checking…';
  };
  onSettled(() => watchOfflineState(setState));
  return (
    <section class="offline-state" data-state={state()?.kind ?? 'checking'}>
      <h2>Play with no network</h2>
      <p role="status">
        <strong>{text()}</strong>
      </p>
      <Show when={!isHomeScreenApp()}>
        <p>This is a browser tab. The app on the Home Screen has its own storage, so look at this line there.</p>
      </Show>
    </section>
  );
};
