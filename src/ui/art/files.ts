const idOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.'));

const byId = (files: Readonly<Record<string, string>>): Readonly<Record<string, string>> =>
  Object.fromEntries(Object.entries(files).map(([path, url]) => [idOf(path), url]));

export const PICTURE_FILES = byId(
  import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' })
);

export const CLIP_FILES = byId(
  import.meta.glob<string>('./clips/*.webp', { eager: true, query: '?url', import: 'default' })
);
