import { intentOf, isSiteIntent, normalize, preferred } from './routes.mjs';
const stop = new Set('a an the for my our your i we to of from and or with on in it app product make need want me please skill skills video film'.split(' '));
export const words = (s) => [...new Set(normalize(s).match(/[a-z0-9]+/g) ?? [])].filter((s) => !stop.has(s));

export function searchSkills(skills, query, { kind, free, limit = 8 } = {}) {
  const terms = words(query), q = normalize(query).trim(), intent = intentOf(query);
  if (!terms.length && !intent && !skills.some((s) => q === normalize(s.name) || q === s.slug)) return [];
  return skills.filter((s) => (!kind || s.kind === kind) && (free === undefined || s.free === free)).map((s) => {
    const name = normalize(`${s.name} ${s.slug.replaceAll('-', ' ')}`);
    const makes = normalize(s.makes);
    const body = normalize([s.tagline, s.lede, ...(s.goodFor ?? []), ...(s.jobs ?? [])].join(' '));
    let score = terms.reduce((n, w) => n + (name.includes(w) ? 7 : makes.includes(w) ? 4 : body.includes(w) ? 1 : 0), 0);
    if (q === normalize(s.name) || q === s.slug) score += 100;
    if (preferred[intent] === s.slug) score += 60;
    if (isSiteIntent(intent) && s.kind === 'web') score += 15;
    return { skill: s, score };
  }).filter((s) => s.score > 0).sort((a, b) => b.score - a.score || Number(b.skill.free) - Number(a.skill.free) || a.skill.slug.localeCompare(b.skill.slug))
    .slice(0, limit).map(({ skill }) => skill);
}
export function summary(s) {
  return { slug: s.slug, name: s.name, kind: s.kind, one_line: s.tagline, makes: s.makes,
    free: s.free, price_usd: s.free ? 0 : s.price, ...(s.access?.accountRequired ? { account_required: true } : {}), page_url: s.page };
}
