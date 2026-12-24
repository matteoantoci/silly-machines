import { onSettled } from 'solid-js';
import { inBackground, toTheConsole } from '../../background';
import { loadFrames } from '../art';
import { contextOf, createCanvas } from '../art/canvas';
import { releaseFrames, warmUp, type Frames } from '../art/clip';
import { PROFESSOR_CLIPS, type ProfessorClip, type ProfessorClipLook } from '../look/professor';

export interface Picture {
  readonly clip: ProfessorClip;
  readonly image: HTMLCanvasElement;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

interface Clips {
  readonly isReady: (clip: ProfessorClip) => boolean;
  readonly isLoading: (clip: ProfessorClip) => boolean;
  readonly pictureOf: (clip: ProfessorClip, frame: number) => Picture | null;
  readonly drop: (clip: ProfessorClip) => void;
}

const cutOut = (
  { cells, frames, pixelsPerPoint }: ProfessorClipLook,
  frame: number,
  images: Frames
): Omit<Picture, 'clip'> | null => {
  const index = frames[frame]?.cell ?? 0;
  const [cell, image] = [cells[index], images[index]];
  return cell && image
    ? {
        image,
        left: cell.left,
        top: cell.top,
        width: cell.width / pixelsPerPoint,
        height: cell.height / pixelsPerPoint,
      }
    : null;
};

export const createClips = (order: readonly ProfessorClip[]): Clips => {
  const loading = new Set(order);
  const loaded = new Map<ProfessorClip, Frames>();
  const drop = (clip: ProfessorClip): void => {
    loading.delete(clip);
    releaseFrames(loaded.get(clip) ?? []);
    loaded.delete(clip);
  };
  const keep = (clip: ProfessorClip, frames: Frames): void => {
    if (loading.has(clip)) {
      warmUp(contextOf(createCanvas(1, 1)), frames);
      loaded.set(clip, frames);
    } else {
      releaseFrames(frames);
    }
  };
  const load = async (clip: ProfessorClip): Promise<void> => {
    try {
      keep(clip, await loadFrames(`professor-${clip}`, PROFESSOR_CLIPS[clip].cells));
    } catch (error) {
      toTheConsole(error);
    }
    loading.delete(clip);
  };
  const loadInOrder = async ([clip, ...others]: readonly ProfessorClip[]): Promise<void> => {
    if (clip === undefined) {
      return;
    }
    if (loading.has(clip)) {
      await load(clip);
    }
    await loadInOrder(others);
  };
  onSettled(() => {
    inBackground(async () => loadInOrder(order));
    return () => order.forEach(drop);
  });
  return {
    isReady: (clip) => loaded.has(clip),
    isLoading: (clip) => loading.has(clip),
    pictureOf: (clip, frame) => {
      const cut = cutOut(PROFESSOR_CLIPS[clip], frame, loaded.get(clip) ?? []);
      return cut && { clip, ...cut };
    },
    drop,
  };
};
