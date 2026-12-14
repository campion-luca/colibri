import type { Shape } from './logic.ts';

const SHAPE: Record<Shape, string> = {
  dash: 'h-[3px] w-2.5 rounded-[1.5px]',
  square: 'size-2 rounded-[2px]',
  dot: 'size-2 rounded-full',
};

/** Un simbolo del calendario. Il significato va scritto accanto o nell'etichetta del giorno. */
export function Mark({ shape, color }: { shape: Shape; color: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex-none ${SHAPE[shape]}`}
      style={{ background: color }}
    />
  );
}
