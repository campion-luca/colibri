import { refresh, saveTable, useData, useTable } from '../data/store.ts';
import { topicChanges, type Topic, type TopicsDraft } from './logic.ts';

/** Tutti i macro-argomenti. `null` finché non sono stati caricati la prima volta. */
export const useTopics = (): Topic[] | null => useTable('topics');

/** Scrive la bozza in un colpo. Restituisce false se ci sono campi da correggere. */
export async function saveTopics(draft: TopicsDraft): Promise<boolean> {
  const r = topicChanges(draft, useData.getState().userId ?? '');
  if (!r.ok) return false;
  await saveTable('topics', 'save_topics', r.upserts, r.deleted);
  // togliendone uno, il database stacca scorte e routine: si rileggono
  if (r.deleted.length) void refresh();
  return true;
}
