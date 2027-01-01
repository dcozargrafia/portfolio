/** Simplified version of the BoxClassifier rules: only ranges of the general classification. */
export interface Limits {
  box1: number;
  box2: number;
}

export type BoxNumber = 1 | 2 | 3;

export const BOXES: readonly BoxNumber[] = [1, 2, 3];

export const INITIAL_LIMITS: Limits = { box1: 6, box2: 16 };

/** Made-up bibs, in the order of a made-up general classification. */
export const BIBS: readonly number[] = [
  101, 106, 102, 103, 104, 105, 109, 115, 110, 120, 116, 111, 117, 112, 118, 108, 119, 107, 113,
  121, 114, 122, 123, 124,
];

export function boxByRule(position: number, limits: Limits): BoxNumber {
  let box: BoxNumber = 3;
  if (position <= limits.box1) box = 1;
  else if (position <= limits.box2) box = 2;
  return box;
}

/** Keeps at least one position in every box, so no rule ends up empty. */
export function moveLimit(limits: Limits, name: keyof Limits, step: number): Limits {
  const min = name === 'box1' ? 1 : limits.box1 + 1;
  const max = name === 'box1' ? limits.box2 - 1 : BIBS.length - 1;
  return { ...limits, [name]: Math.min(max, Math.max(min, limits[name] + step)) };
}

export function bibLabel(bib: number, position: number, box: BoxNumber, manual: boolean): string {
  const exception = manual ? ', excepción manual' : '';
  return `Dorsal ${bib}, puesto ${position}, BOX ${box}${exception}. Mover al siguiente cajón`;
}
