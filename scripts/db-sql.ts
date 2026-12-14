/*
 * Prepara le migrazioni da incollare nel SQL Editor di Supabase, quando la CLI non ha i
 * permessi sul progetto. Le segna anche come applicate, così la CLI non le ripropone.
 * Uso: npm run -s db:sql -- 20261214 | pbcopy   (tutte quelle che iniziano con 20261214)
 */
import { readFileSync, readdirSync } from 'node:fs';

const DIR = new URL('../supabase/migrations/', import.meta.url);
const prefix = process.argv[2];
const files = prefix
  ? readdirSync(DIR)
      .filter((f) => f.startsWith(prefix) && f.endsWith('.sql'))
      .sort()
  : [];
if (!files.length) {
  console.error(
    'Indica con cosa iniziano le migrazioni, per esempio: npm run -s db:sql -- 20261214',
  );
  process.exit(1);
}

for (const f of files) {
  const [, version, name] = /^(\d+)_(.+)\.sql$/.exec(f) ?? [];
  if (!version || !name) throw new Error(`Nome di migrazione non valido: ${f}`);
  console.log(
    `insert into supabase_migrations.schema_migrations (version, name)\nvalues ('${version}', '${name}') on conflict (version) do nothing;\n`,
  );
}
// in fondo, così il SQL Editor mostra il risultato dell'ultima query
for (const f of files) console.log(readFileSync(new URL(f, DIR), 'utf8'));
