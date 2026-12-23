export const waitForFirstTouch = (element: HTMLElement): void => {
  let isTouched = false;
  element.addEventListener('pointerdown', () => {
    isTouched = true;
  });
  element.addEventListener(
    'click',
    (event) => {
      const isFromAKey = event.detail === 0;
      if (!isTouched && !isFromAKey) {
        event.stopPropagation();
        event.preventDefault();
      }
    },
    { capture: true }
  );
};
