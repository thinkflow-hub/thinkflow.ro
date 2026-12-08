// Writes the list of topic pages that exist: article keywords with results in the last 14 days.
// Runs before `next build` / `next dev`. The middleware and the article page both read the list.
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "public", "data", "news");
const OUT = path.join(process.cwd(), "src", "generated", "topic-slugs.json");
const RECENT_DAYS = 14;
const SAFE_SLUG = /^[\p{L}\p{N}][\p{L}\p{N}._+-]{0,79}$/u;

// Same date order as getAllDates() in src/lib/news.ts
function allDates() {
  try {
    const meta = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "metadata.json"), "utf-8"));
    if (meta?.dates?.length) return meta.dates;
  } catch {}
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .map((f) => f.replace(".json", ""))
    .sort()
    .reverse();
}

function readItems(date) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, `${date}.json`), "utf-8")).items || [];
  } catch {
    return [];
  }
}

const dates = allDates();
const recent = dates
  .slice(0, RECENT_DAYS)
  .flatMap(readItems)
  .map((i) => [i.title, i.description, ...(i.keywords || [])].join(" ").toLowerCase());

const slugs = new Set();
for (const keyword of new Set(dates.flatMap(readItems).flatMap((i) => i.keywords || []))) {
  const slug = keyword.toLowerCase().replace(/\s+/g, "-");
  const topic = slug.replace(/-/g, " ");
  if (SAFE_SLUG.test(slug) && recent.some((text) => text.includes(topic))) slugs.add(slug);
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify([...slugs].sort()));
console.log(`[topics] ${slugs.size} topic pages listed`);
