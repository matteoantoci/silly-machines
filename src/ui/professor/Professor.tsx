import { For, Show } from 'solid-js';
import { PICTURE_FILES } from '../art/files';
import { lookOf } from '../look/look';
import { NECK, PROFESSOR } from '../look/professor';
import { eyesFromTheFoot, lookFrom } from '../look/pupils';
import { PROFESSOR_FOOT } from '../look/workshop';
import { LidsAndMouth } from './LidsAndMouth';
import type { Point } from '../../model/level';
import type { LayerLook } from '../look/workshop';
import type { ProfessorPose } from './pose';
import type { JSX } from '@solidjs/web';

const { width, height, pupil } = PROFESSOR;

const EYES = eyesFromTheFoot(PROFESSOR);

const share = (part: number): string => `${part * 100}%`;

const AT_THE_NECK = `${share(NECK.x)} ${share(NECK.y)}`;

const Picture = (props: { readonly look: LayerLook }) => (
  <img
    src={lookOf(PICTURE_FILES, props.look.picture)}
    alt=""
    decoding="sync"
    draggable="false"
    style={{
      left: share(props.look.left),
      top: share(props.look.top),
      width: share(props.look.width),
      height: share(props.look.height),
    }}
  />
);

const Pupils = (props: { readonly focus: Point | null }): JSX.Element => (
  <For each={EYES}>
    {(eye) => {
      const look = (): Point => lookFrom(PROFESSOR, eye, props.focus);
      return (
        <i
          style={{
            left: `${eye.x + width / 2 - pupil.radius}px`,
            top: `${eye.y + height - pupil.radius}px`,
            width: `${2 * pupil.radius}px`,
            height: `${2 * pupil.radius}px`,
            transform: `translate(${look().x}px, ${look().y}px)`,
          }}
        />
      );
    }}
  </For>
);

const Head = (props: { readonly pose: ProfessorPose }): JSX.Element => (
  <div
    class="professor-head"
    style={{
      'transform-origin': AT_THE_NECK,
      transform: `rotate(${props.pose.nod}deg)`,
    }}
  >
    <Picture look={PROFESSOR.head} />
    <Pupils focus={props.pose.focus} />
    <LidsAndMouth lids={props.pose.lids} isMouthOpen={props.pose.isInBed} />
    <Show when={props.pose.hasCap}>
      <Picture look={PROFESSOR.nightCap} />
    </Show>
  </div>
);

export const Professor = (props: { readonly pose: ProfessorPose }): JSX.Element => (
  <div
    class="professor"
    style={{
      left: `${PROFESSOR_FOOT.x - width / 2}px`,
      top: `${PROFESSOR_FOOT.y - height}px`,
      width: `${width}px`,
      height: `${height}px`,
      'transform-origin': AT_THE_NECK,
      transform: `translate(${props.pose.at.x}px, ${props.pose.at.y}px) rotate(${props.pose.turn}deg)`,
    }}
  >
    <Show when={!props.pose.isInBed}>
      <Picture look={PROFESSOR.body} />
      <Picture look={PROFESSOR.arm} />
    </Show>
    <Head pose={props.pose} />
  </div>
);
