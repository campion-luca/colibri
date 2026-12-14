import { TempiIcon } from '../../ui/icons.tsx';
import type { ModuleDef } from '../types.ts';
import { TempiPage } from './TempiPage.tsx';

export const tempi: ModuleDef = {
  id: 'tempi',
  label: 'Tempi',
  Icon: TempiIcon,
  Page: TempiPage,
};
