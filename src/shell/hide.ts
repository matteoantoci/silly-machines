const onVisibility = (state: DocumentVisibilityState, run: () => void): (() => void) => {
  const listen = (): void => {
    if (document.visibilityState === state) {
      run();
    }
  };
  document.addEventListener('visibilitychange', listen);
  return () => document.removeEventListener('visibilitychange', listen);
};

export const onHide = (run: () => void): (() => void) => onVisibility('hidden', run);

export const onShow = (run: () => void): (() => void) => onVisibility('visible', run);
