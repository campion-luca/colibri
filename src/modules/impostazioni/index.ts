import { ImpostazioniIcon } from '../../ui/icons.tsx';
import type { ModuleDef } from '../types.ts';
import { ImpostazioniPage } from './ImpostazioniPage.tsx';

export const impostazioni: ModuleDef = {
  id: 'impostazioni',
  label: 'Impostazioni',
  shortLabel: 'Impost.',
  Icon: ImpostazioniIcon,
  Page: ImpostazioniPage,
};
