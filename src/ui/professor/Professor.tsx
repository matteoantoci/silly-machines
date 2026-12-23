import { For, Show } from 'solid-js';
import { PICTURE_FILES } from '../art/files';
import { lookOf } from '../look/look';
import { NECK, PROFESSOR } from '../look/professor';
import { eyesFromTheFoot, lookFrom } from '../look/pupils';
import { PROFESSOR_FOOT } from '../look/workshop';
import { angleOf, elbow, pocket, RAISED, widthOf } from './arm';
import { LidsAndMouth } from './LidsAndMouth';
import type { Point } from '../../model/level';
import type { LayerLook } from '../look/workshop';
import type { ProfessorPose } from './pose';
import type { JSX } from '@solidjs/web';

const { width, height, pupil } = PROFESSOR;

const EYES = eyesFromTheFoot(PROFESSOR);

const share = (part: number): string => `${part * 100}%`;

const AT_THE_NECK = `${share(NECK.x)} ${share(NECK.y)}`;

const Picture = (props: { readonly name: string; readonly look: LayerLook; readonly style?: JSX.CSSProperties }) => (
  <img
    class={props.name}
    src={lookOf(PICTURE_FILES, props.look.picture)}
    alt=""
    decoding="sync"
    draggable="false"
    style={{
      left: share(props.look.left),
      top: share(props.look.top),
      width: share(props.look.width),
      height: share(props.look.height),
      ...props.style,
    }}
  />
);

const ELBOW_IN_THE_ARM = `${elbow.x + width / 2 - PROFESSOR.arm.left * width}px ${
  elbow.y + height - PROFESSOR.arm.top * height
}px`;

const Arm = (props: { readonly pose: ProfessorPose['arm'] }): JSX.Element => (
  <div class="arm-window" style={{ 'clip-path': props.pose.isInPocket ? `inset(-99% -99% ${-pocket.y}px)` : 'none' }}>
    <Picture
      name="arm"
      look={PROFESSOR.arm}
      style={{
        'transform-origin': ELBOW_IN_THE_ARM,
        transform: `rotate(${RAISED + angleOf(props.pose)}rad) scale(${props.pose.length}, ${widthOf(props.pose)}) rotate(${-RAISED}rad)`,
      }}
    />
  </div>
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
    <Picture name="head" look={PROFESSOR.head} />
    <Pupils focus={props.pose.focus} />
    <LidsAndMouth lids={props.pose.lids} yawn={props.pose.yawn} />
    <Show when={props.pose.cap}>
      {(cap) => (
        <Picture
          name="night-cap"
          look={PROFESSOR.nightCap}
          style={{
            transform: `translate(${cap().at.x}px, ${cap().at.y}px) rotate(${cap().turn}deg) scale(${cap().scale})`,
          }}
        />
      )}
    </Show>
  </div>
);

export const Professor = (props: { readonly pose: ProfessorPose }): JSX.Element => {
  const squash = (): number => (props.pose.tuck > 0 ? 0 : props.pose.squash);
  return (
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
      <div class="squash" style={{ transform: `scale(${1 + squash() / 2}, ${1 - squash()})` }}>
        <Show when={props.pose.tuck < 1}>
          <div
            class="professor-body"
            style={{
              'transform-origin': AT_THE_NECK,
              transform: `scale(${1 - 0.2 * props.pose.tuck}, ${1 - 0.8 * props.pose.tuck})`,
            }}
          >
            <Picture name="body" look={PROFESSOR.body} />
            <Arm pose={props.pose.arm} />
          </div>
        </Show>
        <Head pose={props.pose} />
      </div>
    </div>
  );
};
