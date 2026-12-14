import { BudgetIcon } from '../../ui/icons.tsx';
import type { ModuleDef } from '../types.ts';
import { BudgetCard } from './BudgetCard.tsx';
import { BudgetPage } from './BudgetPage.tsx';

export const budget: ModuleDef = {
  id: 'budget',
  label: 'Budget',
  Icon: BudgetIcon,
  Page: BudgetPage,
  home: { order: 1, Card: BudgetCard },
};
