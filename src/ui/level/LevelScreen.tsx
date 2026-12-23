import { createEffect, createMemo } from 'solid-js';
import { loadArt } from '../art';
import { startGame, type Game, type LevelEvents } from './game';
import type { Level, Placement } from '../../model/level';
import type { StageHandle } from '../stage/Stage';
import type { JSX } from '@solidjs/web';

interface LevelScreenProps extends LevelEvents {
  readonly level: Level;
  readonly placement: Placement;
  readonly isLast: boolean;
  readonly stage: StageHandle;
}

export const LevelScreen = (props: LevelScreenProps): JSX.Element => {
  const canvas = document.createElement('canvas');
  canvas.className = 'level';
  let game: Game | undefined;
  const art = createMemo(() => loadArt(props.level));

  createEffect(art, {
    effect: (ready) => {
      const { level, placement, isLast, stage, onCue, onPlacement, onPhase, onPress, onWin } = props;
      const started = startGame(
        { canvas, level, placement, isLast, onCue, onPlacement, onPhase, onPress, onWin },
        ready
      );
      started.fit(stage.view());
      game = started;
      return () => started.stop();
    },
    error: reportError,
  });
  createEffect(
    () => props.stage.view(),
    (view) => game?.fit(view)
  );
  canvas.addEventListener('pointerdown', (event) => game?.tap(props.stage.pointOf(event)));
  return canvas;
};
