import { withPage } from './chrome.ts';
import { withServer } from './server.ts';
import { castle3Checks } from './smoke-castle-3.ts';
import { runGroups, type Group } from './smoke-groups.ts';
import { harderLevelChecks } from './smoke-harder.ts';
import { lastLevelChecks, noEndChecks } from './smoke-last-level.ts';
import { musicChecks, switchChecks } from './smoke-music.ts';
import { newPartChecks, newPartUprightChecks } from './smoke-new-parts.ts';
import { nightMusicChecks } from './smoke-night-music.ts';
import { completeOfflineChecks, completeUpdateChecks, offlineStateChecks } from './smoke-offline-state.ts';
import { offlineChecks, updateChecks } from './smoke-offline.ts';
import { watchErrors } from './smoke-page.ts';
import { parentChecks, parentUprightChecks, resetChecks } from './smoke-parent.ts';
import { missingClipChecks, professorChecks } from './smoke-professor.ts';
import { firstLevelChecks } from './smoke-progress.ts';
import { saveCodeChecks } from './smoke-save-code.ts';
import { sceneChecks, sceneUprightChecks } from './smoke-scenes.ts';
import { secondWishChecks } from './smoke-second-wishes.ts';
import { nightChecks, nightUpdateChecks, sessionChecks } from './smoke-sessions.ts';
import { uprightChecks } from './smoke-upright.ts';
import type { Page } from 'puppeteer-core';

const SHARPNESS = 3;
const INSETS = { top: 0, bottom: 21, left: 47, right: 47 } as const;

const onPage =
  (play: (page: Page, url: string) => Promise<void>): Group =>
  async (url) =>
    withPage(SHARPNESS, async (page) => {
      const checkErrors = watchErrors(page);
      const session = await page.createCDPSession();
      await session.send('Emulation.setSafeAreaInsetsOverride', { insets: INSETS });
      await play(page, url);
      checkErrors();
    });

const GROUPS: Readonly<Record<string, Group>> = {
  'castle-3': onPage(castle3Checks),
  'sound-switches': onPage(switchChecks),
  'second-wishes': onPage(secondWishChecks),
  'harder-levels': onPage(harderLevelChecks),
  'first-levels': onPage(firstLevelChecks),
  parent: onPage(parentChecks),
  'no-end': onPage(noEndChecks),
  'last-level': onPage(lastLevelChecks),
  'save-code': onPage(saveCodeChecks),
  reset: onPage(resetChecks),
  scenes: onPage(sceneChecks),
  night: onPage(nightChecks),
  sessions: onPage(sessionChecks),
  professor: onPage(professorChecks),
  'new-part': onPage(newPartChecks),
  upright: onPage(uprightChecks),
  'night-music': onPage(nightMusicChecks),
  music: onPage(musicChecks),
  'parent-upright': onPage(parentUprightChecks),
  offline: offlineChecks,
  update: updateChecks,
  'offline-state': offlineStateChecks,
  'offline-complete': completeOfflineChecks,
  'offline-updated': completeUpdateChecks,
  'scenes-upright': onPage(sceneUprightChecks),
  'new-part-upright': onPage(newPartUprightChecks),
  'night-update': nightUpdateChecks,
  'missing-clips': missingClipChecks,
};

await withServer('smoke', async (url) => runGroups(GROUPS, process.argv.slice(2), url));
