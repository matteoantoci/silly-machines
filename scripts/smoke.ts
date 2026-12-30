import { withPage } from './chrome.ts';
import { withServer } from './server.ts';
import { castle11Checks } from './smoke-castle-11.ts';
import { finalLevelChecks } from './smoke-final-levels.ts';
import { runGroups, type Group } from './smoke-groups.ts';
import { levelsAfter } from './smoke-harder.ts';
import { lastLevelChecks, noEndChecks } from './smoke-last-level.ts';
import { musicChecks, switchChecks } from './smoke-music.ts';
import { newPartChecks, newPartUprightChecks } from './smoke-new-parts.ts';
import { nightMusicChecks } from './smoke-night-music.ts';
import { completeOfflineChecks, completeUpdateChecks, offlineStateChecks } from './smoke-offline-state.ts';
import { offlineChecks, updateChecks } from './smoke-offline.ts';
import { watchErrors } from './smoke-page.ts';
import { parentChecks, parentUprightChecks, resetChecks } from './smoke-parent.ts';
import { missingClipChecks, professorChecks } from './smoke-professor.ts';
import { almostFinishedChecks, finishedChecks, firstLevelChecks } from './smoke-progress.ts';
import { saveCodeChecks } from './smoke-save-code.ts';
import { sceneChecks, sceneUprightChecks } from './smoke-scenes.ts';
import { allFinishedChecks, secondPageChecks } from './smoke-second-page.ts';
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
  'castle-11': onPage(castle11Checks),
  'sound-switches': onPage(switchChecks),
  'final-levels': onPage(finalLevelChecks),
  parent: onPage(parentChecks),
  'night-music': onPage(nightMusicChecks),
  'castle-5-to-8': onPage(levelsAfter(4, 4)),
  'castle-13-to-16': onPage(levelsAfter(12, 4)),
  'castle-17-to-20': onPage(levelsAfter(16, 4)),
  'castle-21-to-24': onPage(levelsAfter(20, 4)),
  'last-level': onPage(lastLevelChecks),
  'no-end': onPage(noEndChecks),
  'first-levels': onPage(firstLevelChecks),
  'save-code': onPage(saveCodeChecks),
  'second-page': onPage(secondPageChecks),
  reset: onPage(resetChecks),
  'missing-clips': missingClipChecks,
  update: updateChecks,
  night: onPage(nightChecks),
  scenes: onPage(sceneChecks),
  'new-part': onPage(newPartChecks),
  upright: onPage(uprightChecks),
  offline: offlineChecks,
  sessions: onPage(sessionChecks),
  'offline-state': offlineStateChecks,
  'offline-updated': completeUpdateChecks,
  music: onPage(musicChecks),
  'offline-complete': completeOfflineChecks,
  'parent-upright': onPage(parentUprightChecks),
  'scenes-upright': onPage(sceneUprightChecks),
  professor: onPage(professorChecks),
  'all-finished': onPage(allFinishedChecks),
  'new-part-upright': onPage(newPartUprightChecks),
  'night-update': nightUpdateChecks,
  finished: onPage(finishedChecks),
  'almost-finished': onPage(almostFinishedChecks),
};

await withServer('smoke', async (url) => runGroups(GROUPS, process.argv.slice(2), url));
