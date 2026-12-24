import type { JSX } from '@solidjs/web';

export const SunOnTheBed = (): JSX.Element => (
  <div class="sun-on-the-bed">
    <svg viewBox="0 0 844 390">
      <radialGradient id="sunlight">
        <stop offset="0.45" stop-color="#ffd24a" stop-opacity="0.85" />
        <stop offset="0.75" stop-color="#ffd76a" stop-opacity="0.3" />
        <stop offset="1" stop-color="#ffd76a" stop-opacity="0" />
      </radialGradient>
      <ellipse cx="92" cy="258" rx="128" ry="98" fill="url(#sunlight)" />
    </svg>
  </div>
);
