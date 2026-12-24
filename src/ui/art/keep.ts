import { PICTURE_FILES } from './files';

const kept: HTMLImageElement[] = [];

export const keepPictures = (): void => {
  for (const url of Object.values(PICTURE_FILES)) {
    const image = new Image();
    image.fetchPriority = 'low';
    image.src = url;
    kept.push(image);
  }
};
