import type { ReactNode } from 'react';
import { sortTopics, type Topic } from '../../topics/logic.ts';
import { URGENCIES } from '../todo/logic.ts';
import { INK, URGENCY_COLOR } from './logic.ts';
import { Mark } from './Mark.tsx';

/** Cosa vogliono dire i simboli: iPhone, To do (dalla più urgente) e i macro-argomenti. */
export function Legend({ topics }: { topics: readonly Topic[] }) {
  return (
    <ul
      aria-label="Legenda"
      className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-line pt-3 text-sm text-ink-2"
    >
      <Entry label="iPhone">
        <Mark shape="dash" color={INK} />
      </Entry>
      <Entry label="To do">
        {URGENCIES.map((u) => (
          <Mark key={u.id} shape="square" color={URGENCY_COLOR[u.id]} />
        ))}
      </Entry>
      {sortTopics(topics).map((t) => (
        <Entry key={t.id} label={t.name}>
          <Mark shape="dot" color={t.color} />
        </Entry>
      ))}
    </ul>
  );
}

function Entry({ label, children }: { label: string; children: ReactNode }) {
  return (
    <li className="flex min-w-0 items-center gap-2">
      <span className="flex flex-none gap-[3px]">{children}</span>
      <span className="min-w-0 wrap-anywhere">{label}</span>
    </li>
  );
}
