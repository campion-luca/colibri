import { ScorteIcon } from '../../ui/icons.tsx';
import type { ModuleDef } from '../types.ts';
import { ScortePage } from './ScortePage.tsx';

export const scorte: ModuleDef = {
  id: 'scorte',
  label: 'Scorte',
  Icon: ScorteIcon,
  Page: ScortePage,
};
