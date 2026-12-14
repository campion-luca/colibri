import { TodoIcon } from '../../ui/icons.tsx';
import type { ModuleDef } from '../types.ts';
import { TodoCard } from './TodoCard.tsx';
import { TodoPage } from './TodoPage.tsx';

export const todo: ModuleDef = {
  id: 'todo',
  label: 'To do',
  Icon: TodoIcon,
  Page: TodoPage,
  home: { order: 2, Card: TodoCard },
};
