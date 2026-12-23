import type { Awake, PlayDay } from './types';

export const isGranted = ({ byParent, today }: Awake, day: PlayDay): boolean => byParent && today.start === day.start;
