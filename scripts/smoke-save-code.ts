import { winCastle3 } from './smoke-level.ts';
import { check, reaches, read, shoot, shows, tap, tapOn } from './smoke-page.ts';
import { closeParentArea, holdReset, HOLD_FOR_THE_RESET, openParentArea, storageOf, textOf } from './smoke-parent.ts';
import { finishFirstLevels, openCastle3 } from './smoke-progress.ts';
import type { Page } from 'puppeteer-core';

const BACK = { x: 70, y: 25 } as const;
const WIN = 'cushion cheese fan';
const MADE = '.make-code textarea';
const PASTED = '.restore-code textarea';
const CODE_OF_ANOTHER_GAME =
  'q1YqSy0qzszPU7Iy1FFKy8zLLM5ITVGyilZKTiwuyUnVNVSK1VEqyElMTs1NzSspVrKqrtVRKk5NzQtILAJxo2NrAQ';

const appears = async (page: Page, selector: string, text: string): Promise<boolean> => {
  try {
    await page.waitForFunction(
      (path, part) => document.querySelector(path)?.textContent.includes(part) ?? false,
      { timeout: 5000 },
      selector,
      text
    );
    return true;
  } catch {
    return false;
  }
};

const valueOf = async (page: Page, selector: string): Promise<string> =>
  page.$eval(selector, (box) => (box instanceof HTMLTextAreaElement ? box.value : ''));

const makeCode = async (page: Page): Promise<string> => {
  await tapOn(page, '.code-make');
  await shows(page, MADE);
  const code = await valueOf(page, MADE);
  check('save code: a button makes and shows the code', code.startsWith('silly-machines-'), code);
  await shoot(page, 'save-code');
  return code;
};

const copyCode = async (page: Page, code: string): Promise<void> => {
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (text: string) => {
          document.body.dataset['copied'] = text;
          return Promise.resolve();
        },
      },
    });
  });
  await tapOn(page, '.code-copy');
  const isTold = await appears(page, '.make-code [role="status"]', 'The code is copied.');
  const copied = await page.evaluate(() => document.body.dataset['copied']);
  check('save code: a second button copies the code', isTold && copied === code, copied);
};

const copyWithNoClipboard = async (page: Page, code: string): Promise<void> => {
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }));
  await tapOn(page, '.code-copy');
  const isTold = await appears(page, '.make-code [role="status"]', 'The code is selected now');
  const selected = await page.$eval(MADE, (box) =>
    box instanceof HTMLTextAreaElement && box === document.activeElement
      ? box.value.slice(box.selectionStart, box.selectionEnd)
      : ''
  );
  check('save code: with no clipboard, the button selects the code and says so', isTold && selected === code, selected);
};

const paste = async (page: Page, text: string): Promise<void> => {
  await tapOn(page, PASTED);
  await page.$eval(PASTED, (box) => {
    if (box instanceof HTMLTextAreaElement) {
      box.select();
    }
  });
  await page.keyboard.sendCharacter(text);
  await tapOn(page, '.code-read');
};

const refuse = async (page: Page, name: string, text: string): Promise<void> => {
  const before = await storageOf(page);
  await paste(page, text);
  const isTold = await appears(page, '.restore-code [role="status"]', 'This is not a complete save code');
  const isAsked = (await page.$('.code-question')) !== null;
  check(`save code: ${name} gives a message`, isTold && !isAsked);
  check(`save code: ${name} changes nothing`, (await storageOf(page)) === before);
};

const restore = async (page: Page, code: string, finished: string): Promise<void> => {
  const empty = await storageOf(page);
  check('save code: the reset deleted the progress', empty !== finished, empty);
  await paste(page, code);
  await shows(page, '.code-question');
  const question = await textOf(page, '.code-question p');
  check(
    'save code: the question shows the levels in the code and on this phone',
    question.includes('The code has 3 finished levels.') && question.includes('This phone has 0 finished levels.'),
    question
  );
  await shoot(page, 'save-code-question');
  await tapOn(page, '.code-keep');
  await page.waitForSelector('.code-question', { hidden: true });
  check('save code: nothing changes before a yes', (await storageOf(page)) === empty);
  await paste(page, code);
  await shows(page, '.code-question');
  await tapOn(page, '.code-replace');
  check(
    'save code: the restore says what is back',
    await appears(page, '.restore-code [role="status"]', 'The progress is restored: 3 finished levels.')
  );
  const restored = await storageOf(page);
  check('save code: the stored progress is the same as before the reset', restored === finished);
  check(
    'save code: the reset and the restore keep the limits and the minutes used',
    restored.includes('\\"minutes\\":25') && /usedMs\\":[1-9]/u.test(restored),
    restored
  );
};

const findProgress = async (page: Page): Promise<void> => {
  await openCastle3(page);
  await reaches(page, 'build');
  check('save code: the parts are back', (await read(page, 'placement')) === WIN);
  await tap(page, [BACK]);
  check('save code: the finished level is back', await shows(page, '.number.finished[data-number="3"]'));
};

export const saveCodeChecks = async (page: Page, url: string): Promise<void> => {
  await finishFirstLevels(page);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await openCastle3(page);
  await winCastle3(page);
  await page.reload({ waitUntil: 'networkidle2' });
  await openParentArea(page);
  await tapOn(page, '[aria-label="Minutes per session"] [data-value="25"]');
  const finished = await storageOf(page);
  const code = await makeCode(page);
  await copyCode(page, code);
  await copyWithNoClipboard(page, code);
  await refuse(page, 'a damaged code', code.slice(0, -12));
  await refuse(page, 'the code of another game', CODE_OF_ANOTHER_GAME);
  await holdReset(page, HOLD_FOR_THE_RESET);
  await restore(page, code, finished);
  await closeParentArea(page);
  await findProgress(page);
  await page.reload({ waitUntil: 'networkidle2' });
  await findProgress(page);
};
