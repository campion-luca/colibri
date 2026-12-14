import { Select } from '../ui/Field.tsx';
import { sortTopics, type Topic } from './logic.ts';

/** Scelta del macro-argomento: facoltativo. */
export function TopicSelect({
  topics,
  value,
  onChange,
  className,
}: {
  topics: readonly Topic[];
  value: string | null;
  onChange: (id: string | null) => void;
  className?: string;
}) {
  return (
    <Select
      label="Macro-argomento"
      className={className}
      value={value ?? ''}
      onChange={(e) => {
        onChange(e.target.value || null);
      }}
    >
      <option value="">Nessuno</option>
      {sortTopics(topics).map((t) => (
        <option key={t.id} value={t.id}>
          {t.name}
        </option>
      ))}
    </Select>
  );
}
