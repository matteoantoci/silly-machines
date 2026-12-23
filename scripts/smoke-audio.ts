import type { CDPSession } from 'puppeteer-core';

export type AudioRecord = {
  readonly contextStates: () => string;
  readonly sources: () => number;
  readonly reset: () => void;
};

export const recordAudio = async (cdp: CDPSession): Promise<AudioRecord> => {
  const contexts: string[] = [];
  let sources = 0;
  cdp.on('WebAudio.contextCreated', (event) => {
    if (event.context.contextType === 'realtime') {
      contexts.push(`new ${event.context.contextState}`);
    }
  });
  cdp.on('WebAudio.contextChanged', (event) => {
    if (event.context.contextType === 'realtime') {
      contexts.push(event.context.contextState);
    }
  });
  cdp.on('WebAudio.audioNodeCreated', (event) => {
    if (event.node.nodeType.startsWith('AudioBufferSource')) {
      sources += 1;
    }
  });
  await cdp.send('WebAudio.enable');
  return {
    contextStates: () => contexts.join(' > '),
    sources: () => sources,
    reset: () => {
      contexts.length = 0;
      sources = 0;
    },
  };
};
