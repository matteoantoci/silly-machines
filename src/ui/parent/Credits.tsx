import { For } from 'solid-js';
import credits from '../../credits.json';
import type { JSX } from '@solidjs/web';

const GROUPS = Object.entries(credits.licences).map(([key, licence]) => ({
  licence,
  entries: credits.entries.filter((entry) => entry.licence === key),
}));

const Link = (props: { readonly to: string; readonly children: JSX.Element }): JSX.Element => (
  <a href={props.to} target="_blank" rel="noopener noreferrer">
    {props.children}
  </a>
);

export const Credits = (): JSX.Element => (
  <section class="parent-credits">
    <h2>Credits</h2>
    <h3>Pictures and clips</h3>
    <p>{credits.pictures.text}</p>
    <For each={GROUPS}>
      {({ licence, entries }) => (
        <>
          <h3>
            Music and sounds: <Link to={licence.url}>{licence.name}</Link>
          </h3>
          <ul>
            <For each={entries}>
              {({ title, author, url }) => (
                <li>
                  <Link to={url}>{title}</Link> by {author}
                </li>
              )}
            </For>
          </ul>
        </>
      )}
    </For>
  </section>
);
