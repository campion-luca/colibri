import type { ComponentType } from 'react';
import type { Icon } from '../ui/icons.tsx';

/** Come un modulo si presenta al menù e alla home. Vive in `src/modules/<id>/index.ts`. */
export interface ModuleDef {
  /** nome della cartella e indirizzo della pagina: `budget` → `#/budget` */
  id: string;
  label: string;
  /** etichetta per la barra in basso, se quella intera non ci sta */
  shortLabel?: string;
  Icon: Icon;
  Page: ComponentType;
  /** scheda in home; chi non ce l'ha non compare */
  home?: {
    /** posizione tra le schede, dalla più piccola */
    order: number;
    Card: ComponentType;
  };
}
