import type { Tables } from '../data/database.types.ts';
import { draftOutcome, nameError, type Outcome } from '../lib/draft.ts';

/** Macro-argomento: Igiene, Cibo… Dà il colore a scorte e routine nel calendario. */
export type Topic = Tables<'topics'>;

/** Colore di chi non ha un macro-argomento. */
export const NO_TOPIC_COLOR = '#5f5b51';

export const topicOf = (topics: readonly Topic[], id: string | null): Topic | undefined =>
  id === null ? undefined : topics.find((t) => t.id === id);

export const sortTopics = (topics: readonly Topic[]): Topic[] =>
  [...topics].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name, 'it'));

export interface TopicDraftRow {
  id: string;
  name: string;
  color: string;
}
export interface TopicsDraft {
  originals: Topic[];
  rows: TopicDraftRow[];
}

export const startTopics = (topics: readonly Topic[]): TopicsDraft => {
  const originals = sortTopics(topics);
  return { originals, rows: originals.map(({ id, name, color }) => ({ id, name, color })) };
};

export function topicChanges(
  { originals, rows }: TopicsDraft,
  userId: string,
): Outcome<Topic, 'name'> {
  let position = Math.max(-1, ...originals.map((t) => t.position));
  return draftOutcome(originals, rows, (r, original) => {
    const name = r.name.trim();
    if (!original && !name) return null;
    const error = nameError(name, 60);
    if (error) return { errors: { name: error } };
    return {
      row: original
        ? { ...original, name, color: r.color }
        : { id: r.id, user_id: userId, name, color: r.color, position: ++position },
    };
  });
}
