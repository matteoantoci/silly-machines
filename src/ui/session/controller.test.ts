import { describe, expect, test } from 'vitest';
import { TICK_MS } from './counter';
import { at, H, launch, MIN } from './fake-phone';
import type { SessionState } from '../../model/session';

const today = { start: at(0, 5), usedMs: 0 };

const usedOf = (state: SessionState): number => (state.kind === 'open' ? state.usedMs : -1);

describe('the end of the rest time', () => {
  test('turns isReadyToWake true at the asleep-until, also with no screen event', () => {
    const { session, page } = launch(at(0, 10), { kind: 'asleep', until: at(0, 10, 30), today });
    expect(session.isReadyToWake()).toBe(false);
    page.advance(30 * MIN - 1);
    expect(session.isReadyToWake()).toBe(false);
    page.advance(1);
    expect(session.isReadyToWake()).toBe(true);
    expect(page.pending()).toBe(0);
  });

  test('lets a wake-tap wake the professor only after it', () => {
    const { session, page } = launch(at(0, 10), { kind: 'asleep', until: at(0, 10, 30), today });
    expect(session.send('wake-tap').state.kind).toBe('asleep');
    page.advance(30 * MIN);
    expect(session.send('wake-tap').state).toEqual({ kind: 'awake', today, byParent: false });
  });
});

describe('the end of the last start time', () => {
  test('puts the professor to sleep on the workshop, 1 ms after the last start time', () => {
    const { session, page, stored } = launch(at(0, 19));
    session.showWorkshop(true);
    expect(session.state().kind).toBe('awake');
    page.advance(45 * MIN);
    expect(session.state().kind).toBe('awake');
    expect(session.fadesToNight()).toBe(false);
    page.advance(1);
    expect(session.state()).toEqual({ kind: 'asleep', until: at(1, 5), today });
    expect(session.fadesToNight()).toBe(true);
    expect(stored()).toMatchObject({ kind: 'asleep', until: at(1, 5), today });
  });

  test('changes nothing while another screen shows, and the next workshop puts the professor to sleep', () => {
    const { session, page } = launch(at(0, 19));
    page.advance(H);
    expect(session.state().kind).toBe('awake');
    expect(page.pending()).toBe(0);
    session.showWorkshop(true);
    expect(session.state().kind).toBe('asleep');
    expect(session.fadesToNight()).toBe(true);
  });

  test('uses the current settings of the parent area', () => {
    const { session, storage } = launch(at(0, 19, 35));
    session.showWorkshop(true);
    expect(session.state().kind).toBe('awake');
    session.showWorkshop(false);
    storage.changeSettings({ ...storage.settings(), minutes: 30 });
    session.showWorkshop(true);
    expect(session.state().kind).toBe('asleep');
  });

  test('sets no timer for a session that the parent opened', () => {
    const { session, page } = launch(at(0, 19), { kind: 'awake', today, byParent: true });
    session.showWorkshop(true);
    page.advance(2 * H);
    expect(session.state().kind).toBe('awake');
    expect(page.pending()).toBe(0);
  });
});

describe('the count of the play time', () => {
  test('counts with a tick while a counted screen shows and the page is visible', () => {
    const { session, page } = launch(at(0, 10));
    session.send('list-open');
    session.count(true);
    page.advance(4 * TICK_MS);
    expect(usedOf(session.state())).toBe(4 * TICK_MS);
    session.count(false);
    page.advance(4 * TICK_MS);
    expect(usedOf(session.state())).toBe(4 * TICK_MS);
    expect(page.pending()).toBe(0);
  });

  test('sets no tick while the page starts hidden, and starts the count at the show', () => {
    const { session, page } = launch(at(0, 10), { kind: 'awake', today, byParent: true }, false);
    session.count(true);
    expect(page.pending()).toBe(0);
    session.show();
    expect(page.pending()).toBe(1);
  });
});

describe('the hide and the show', () => {
  test('stops the count and writes the state at the hide, and counts again after the show', () => {
    const { session, page, stored } = launch(at(0, 10));
    session.send('list-open');
    session.count(true);
    page.advance(TICK_MS);
    session.hide();
    expect(stored()).toMatchObject({ kind: 'open', usedMs: TICK_MS, hiddenAt: at(0, 10) + TICK_MS });
    session.count(true);
    page.advance(10 * MIN);
    expect(usedOf(session.state())).toBe(TICK_MS);
    session.show();
    expect(session.state()).toMatchObject({ kind: 'open', hiddenAt: null });
    page.advance(TICK_MS);
    expect(usedOf(session.state())).toBe(2 * TICK_MS);
  });

  test('writes the state at each hide, also when the hide changes nothing', () => {
    const asleep: SessionState = { kind: 'asleep', until: at(0, 11), today };
    const { session, storage, stored } = launch(at(0, 10), asleep);
    storage.write({ kind: 'awake', today, byParent: false });
    session.hide();
    expect(stored()).toMatchObject(asleep);
  });

  test('ends the session at a show after the rest time', () => {
    const { session, page } = launch(at(0, 10));
    session.send('list-open');
    session.count(true);
    page.advance(TICK_MS);
    session.hide();
    page.advance(2 * H);
    session.show();
    expect(session.state()).toMatchObject({ kind: 'asleep', until: at(0, 11) + TICK_MS });
    expect(session.isReadyToWake()).toBe(true);
    expect(page.pending()).toBe(0);
  });
});
