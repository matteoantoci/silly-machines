const onVisibility = (state: DocumentVisibilityState, run: () => void): void => {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === state) {
      run();
    }
  });
};

export const onHide = (run: () => void): void => onVisibility('hidden', run);

export const onShow = (run: () => void): void => onVisibility('visible', run);
