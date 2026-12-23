import { For } from 'solid-js';
import { levelButtons, placesOf } from '../../model/level-buttons';
import { LEVELS } from '../../model/levels';
import type { Level, Place } from '../../model/level';
import type { ParentTools } from './sections';
import type { JSX } from '@solidjs/web';

const nameOf = (place: Place): string => `${place.charAt(0).toUpperCase()}${place.slice(1)}`;

const levelsIn = (place: Place): readonly { readonly number: number; readonly level: Level }[] =>
  levelButtons(LEVELS, place, []).flatMap(({ number, level }) => (level ? [{ number, level }] : []));

export const AnyLevel = (props: ParentTools): JSX.Element => (
  <section class="any-level">
    <h2>Open any level</h2>
    <p>The level starts with empty gaps. It changes no progress and does not count as play time.</p>
    <For each={placesOf(LEVELS)}>
      {(place) => (
        <>
          <h3>{nameOf(place)}</h3>
          <div class="parent-levels">
            <For each={levelsIn(place)}>
              {({ number, level }) => (
                <button type="button" data-level={level.id} onClick={() => props.routes.openAnyLevel(place, level)}>
                  {number} · {level.character}, {level.wish}
                </button>
              )}
            </For>
          </div>
        </>
      )}
    </For>
  </section>
);
