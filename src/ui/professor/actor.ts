import { createSignal, onSettled } from 'solid-js';
import { inBackground, toTheConsole } from '../../background';
import { loadFrames } from '../art';
import { contextOf, createCanvas } from '../art/canvas';
import { releaseFrames, warmUp, type Frames } from '../art/clip';
import { PROFESSOR_CLIPS, type ProfessorClip } from '../look/professor';
import { actUntil, pointAt, stepOf, WAITING, type Acting, type Loaded, type Step } from './acting';
import type { Accessor } from 'solid-js';

export interface Picture {
  readonly clip: ProfessorClip;
  readonly image: HTMLCanvasElement;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface Actor {
  readonly picture: Accessor<Picture | null>;
  readonly helloAt: () => number | null;
  readonly play: (now: number) => void;
  readonly point: (now: number) => void;
}

type FramesByClip = Readonly<Record<ProfessorClip, Frames>>;

const NOTHING: FramesByClip = { hello: [], idle: [] };

const pictureOf = ({ clip, frame }: Step, frames: FramesByClip): Picture | null => {
  const { cells, frames: order, pixelsPerPoint } = PROFESSOR_CLIPS[clip];
  const index = order[frame]?.cell ?? 0;
  const [cell, image] = [cells[index], frames[clip][index]];
  return cell && image
    ? {
        clip,
        image,
        left: cell.left,
        top: cell.top,
        width: cell.width / pixelsPerPoint,
        height: cell.height / pixelsPerPoint,
      }
    : null;
};

const createClips = (): { readonly frames: () => FramesByClip; readonly loaded: () => Loaded } => {
  let frames = NOTHING;
  let loaded: Loaded = { hello: false, idle: false };
  let isGone = false;
  const load = async (clip: ProfessorClip): Promise<void> => {
    const cut = await loadFrames(`professor-${clip}`, PROFESSOR_CLIPS[clip].cells);
    if (isGone) {
      releaseFrames(cut);
      return;
    }
    warmUp(contextOf(createCanvas(1, 1)), cut);
    frames = { ...frames, [clip]: cut };
    loaded = { ...loaded, [clip]: true };
  };
  const loadBoth = async (): Promise<void> => {
    try {
      await load('hello');
    } catch (error) {
      toTheConsole(error);
    }
    if (!isGone) {
      await load('idle');
    }
  };
  onSettled(() => {
    inBackground(loadBoth);
    return () => {
      isGone = true;
      releaseFrames([...frames.hello, ...frames.idle]);
    };
  });
  return { frames: () => frames, loaded: () => loaded };
};

export const createActor = (): Actor => {
  const { frames, loaded } = createClips();
  const [picture, setPicture] = createSignal<Picture | null>(null);
  let acting: Acting = WAITING;
  let helloAt: number | null = null;
  const show = (next: Acting): void => {
    const [before, step] = [stepOf(acting), stepOf(next)];
    acting = next;
    if (step !== before) {
      helloAt ??= step?.clip === 'hello' ? next.since : null;
      setPicture(step && pictureOf(step, frames()));
    }
  };
  return {
    picture,
    helloAt: () => helloAt,
    play: (now) => show(actUntil(acting, now, loaded())),
    point: (now) => show(pointAt(acting, now, loaded())),
  };
};
