/* Generates supabase/seed.sql from src/data/site.js so the CMS starts with
   the exact content the site currently ships with.  Run: npm run seed:sql */
import { writeFileSync, mkdirSync } from "node:fs";
import { collections, defaultSettings } from "../src/data/site.js";

const q = (v) => `'${String(v ?? "").replace(/'/g, "''")}'`;
const json = (v) => `$json$${JSON.stringify(v)}$json$::jsonb`;

/* The slug must be a stable unique key per collection. Index-based for
   items without their own slug ensures no duplicates. */
const slugFor = (collection, item, i) => {
  const base = item.slug || item.title || item.name || item.label || item.eyebrow || `${collection}-${i + 1}`;
  return String(base)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) + (item.slug ? "" : `-${i + 1}`);
};

let sql = `-- ============================================================================
-- ETAX CMS — seed content generated from src/data/site.js
-- Regenerate with: npm run seed:sql
-- Safe to re-run: existing (collection, slug) pairs are updated in place.
-- ============================================================================

insert into public.content (collection, slug, title, data, sort_order, status)
values
`;

const values = [];
for (const [key, def] of Object.entries(collections)) {
  def.items.forEach((item, i) => {
    const slug = slugFor(key, item, i);
    const title = item.title || item.name || item.label || item.eyebrow || `${def.label} ${i + 1}`;
    values.push(
      `  (${q(key)}, ${q(slug)}, ${q(title)}, ${json(item)}, ${i}, 'published')`
    );
  });
}

sql += values.join(",\n");
sql += `
on conflict (collection, slug) do update
  set data = excluded.data,
      title = excluded.title,
      sort_order = excluded.sort_order;

insert into public.site_settings (id, data)
values (1, ${json(defaultSettings)})
on conflict (id) do update set data = public.site_settings.data || excluded.data;
`;

mkdirSync("supabase", { recursive: true });
writeFileSync("supabase/seed.sql", sql);
console.log(`Wrote supabase/seed.sql (${values.length} content rows)`);
