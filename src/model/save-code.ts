import { readProgress, storedProgress, type Progress } from './progress';
import type { Level } from './level';

const MARK = 'silly-machines-';
const FORMAT_WITH_CHECKSUM = 'deflate';

const pipe = async (
  bytes: Uint8Array<ArrayBuffer>,
  stream: CompressionStream | DecompressionStream
): Promise<Uint8Array<ArrayBuffer>> =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

const toBase64url = (bytes: Uint8Array): string =>
  btoa(Array.from(bytes, (byte) => String.fromCodePoint(byte)).join(''))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');

const fromBase64url = (text: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (char) => char.codePointAt(0) ?? 0);

export const saveCode = async (progress: Progress): Promise<string> => {
  const json = new TextEncoder().encode(JSON.stringify(storedProgress(progress)));
  return `${MARK}${toBase64url(await pipe(json, new CompressionStream(FORMAT_WITH_CHECKSUM)))}`;
};

export const readSaveCode = async (text: string, levels: readonly Level[]): Promise<Progress | null> => {
  const code = text.replaceAll(/\s/gu, '');
  if (!code.startsWith(MARK)) {
    return null;
  }
  try {
    const packed = fromBase64url(code.slice(MARK.length));
    const json = new TextDecoder().decode(await pipe(packed, new DecompressionStream(FORMAT_WITH_CHECKSUM)));
    return readProgress(JSON.parse(json), levels);
  } catch {
    return null;
  }
};
