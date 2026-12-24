import { Show } from 'solid-js';
import { PICTURE_FILES } from '../art/files';
import { Figure } from '../buttons/Figure';
import { CHARACTERS } from '../look/characters';
import { CROWN } from '../look/doors';
import { lookOf } from '../look/look';
import { PLACE_LOOKS } from '../look/places';
import type { Place } from '../../model/level';
import type { DoorLook } from '../look/doors';
import type { DoorPose } from './door-motion';
import type { JSX } from '@solidjs/web';

const BEYOND_THE_FRAME = 110;
const HIDDEN = 62;
const OUT = -54;
const HIDDEN_LEAN = 9;
const HEAD_ONLY = 'inset(0 0 54% 0)';
const DARKEST = 0.4;

interface PartProps {
  readonly look: DoorLook;
  readonly pose: DoorPose;
}

const px = (length: number): string => `${length}px`;

const boxOf = ({ left, top, width, height }: DoorLook['opening']): JSX.CSSProperties => ({
  left: px(left),
  top: px(top),
  width: px(width),
  height: px(height),
});

const Dweller = (props: PartProps & { readonly isHeadOnly?: boolean }): JSX.Element => (
  <Show when={props.pose.out > 0}>
    <span
      class="dweller"
      style={{
        right: px(props.look.opening.width - props.look.dweller.width),
        'clip-path': props.isHeadOnly === true ? HEAD_ONLY : 'none',
        transform: `translateX(${HIDDEN + (OUT - HIDDEN) * props.pose.out}px) rotate(${
          HIDDEN_LEAN * (1 - props.pose.out) + props.pose.lean
        }deg)`,
      }}
    >
      <Figure
        look={CHARACTERS[props.look.dweller.character]}
        width={props.look.dweller.width}
        eyes={{ gaze: props.pose.gaze, lids: props.pose.lids }}
      />
    </span>
  </Show>
);

const Wood = (props: { readonly look: DoorLook }): JSX.Element => {
  const { opening, cleanWood, picture, width, height } = props.look;
  const { mirrorAt, outline, ...area } = cleanWood;
  const src = lookOf(PICTURE_FILES, picture);
  const mirrored = { left: -area.left, top: 2 * mirrorAt - height - area.top, width, height };
  return (
    <span class="wood">
      <img
        src={src}
        alt=""
        decoding="sync"
        draggable="false"
        style={boxOf({ left: -opening.left, top: -opening.top, width, height })}
      />
      <span
        class="clean-wood"
        style={{
          ...boxOf({ ...area, left: area.left - opening.left, top: area.top - opening.top }),
          'clip-path': outline,
        }}
      >
        <img src={src} alt="" decoding="sync" draggable="false" style={boxOf(mirrored)} />
      </span>
    </span>
  );
};

const Leaf = (props: PartProps): JSX.Element => (
  <span
    class="leaf"
    style={{
      ...boxOf(props.look.opening),
      'border-radius': props.look.arch,
      transform: `perspective(900px) rotateY(${props.pose.leaf}deg)`,
    }}
  >
    <Wood look={props.look} />
    <span class="leaf-shade" style={{ opacity: Math.max(0, DARKEST * Math.sin((props.pose.leaf * Math.PI) / 180)) }} />
  </span>
);

interface DoorProps {
  readonly place: Place;
  readonly isFinished: boolean;
  readonly width: number;
  readonly pose: DoorPose;
}

export const Door = (props: DoorProps): JSX.Element => {
  const look = lookOf(PLACE_LOOKS, props.place).door;
  const { opening, arch, picture, width, height } = look;
  return (
    <span
      class="whole-door"
      style={{ width: px(width), height: px(height), transform: `scale(${props.width / width})` }}
    >
      <span class="door-body" style={{ transform: `translateY(${-props.pose.hop}px) rotate(${props.pose.tilt}deg)` }}>
        <img src={lookOf(PICTURE_FILES, picture)} alt="" decoding="sync" draggable="false" />
        <span class="opening" style={{ ...boxOf(opening), 'border-radius': arch }}>
          <Dweller look={look} pose={props.pose} />
        </span>
        <span
          class="over-the-frame"
          style={{
            left: px(opening.left - BEYOND_THE_FRAME),
            top: px(opening.top),
            width: px(opening.width + BEYOND_THE_FRAME),
            height: px(opening.height),
          }}
        >
          <Dweller look={look} pose={props.pose} isHeadOnly />
        </span>
        <Leaf look={look} pose={props.pose} />
        <Show when={props.isFinished}>
          <img
            class="crown"
            src={lookOf(PICTURE_FILES, CROWN.picture)}
            alt=""
            decoding="sync"
            draggable="false"
            style={boxOf(CROWN)}
          />
        </Show>
      </span>
    </span>
  );
};
