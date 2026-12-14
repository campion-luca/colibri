import { CalendarioIcon } from '../../ui/icons.tsx';
import type { ModuleDef } from '../types.ts';
import { CalendarioCard } from './CalendarioCard.tsx';
import { CalendarioPage } from './CalendarioPage.tsx';

export const calendario: ModuleDef = {
  id: 'calendario',
  label: 'Calendario',
  shortLabel: 'Calend.',
  Icon: CalendarioIcon,
  Page: CalendarioPage,
  home: { order: 3, Card: CalendarioCard },
};
