import { RoutineIcon } from '../../ui/icons.tsx';
import type { ModuleDef } from '../types.ts';
import { RoutinePage } from './RoutinePage.tsx';

export const routine: ModuleDef = {
  id: 'routine',
  label: 'Routine',
  Icon: RoutineIcon,
  Page: RoutinePage,
};
