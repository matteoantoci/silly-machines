import { createSignal } from 'solid-js';
import { actUntil, pointAt, stepOf, WAITING, WORKSHOP_CLIPS, type Acting, type Loaded } from './acting';
import { createClips, type Picture } from './clips';
import type { Accessor } from 'solid-js';

export interface Actor {
  readonly picture: Accessor<Picture | null>;
  readonly helloAt: () => number | null;
  readonly play: (now: number) => void;
  readonly point: (now: number) => void;
}

export const createActor = (): Actor => {
  const clips = createClips(WORKSHOP_CLIPS);
  const loaded = (): Loaded => ({ hello: clips.isReady('hello'), idle: clips.isReady('idle') });
  const [picture, setPicture] = createSignal<Picture | null>(null);
  let acting: Acting = WAITING;
  let helloAt: number | null = null;
  const show = (next: Acting): void => {
    const [before, step] = [stepOf(acting), stepOf(next)];
    acting = next;
    if (step !== before) {
      helloAt ??= step?.clip === 'hello' ? next.since : null;
      setPicture(step && clips.pictureOf(step.clip, step.frame));
    }
  };
  return {
    picture,
    helloAt: () => helloAt,
    play: (now) => show(actUntil(acting, now, loaded())),
    point: (now) => show(pointAt(acting, now, loaded())),
  };
};
