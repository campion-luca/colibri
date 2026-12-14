import { NO_TOPIC_COLOR, type Topic } from './logic.ts';

/** Il bollino del macro-argomento, lo stesso del calendario. Grigio se manca. */
export function TopicDot({ topic }: { topic: Topic | undefined }) {
  return (
    <span
      aria-hidden="true"
      className="size-2.5 flex-none rounded-[5px]"
      style={{ background: topic?.color ?? NO_TOPIC_COLOR }}
    />
  );
}
