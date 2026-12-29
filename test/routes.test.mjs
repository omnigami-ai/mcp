import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Catalogue } from '../src/catalogue.mjs';
import { recommend } from '../src/recommend.mjs';
import { deliverables, preferred, siteLooks } from '../src/routes.mjs';
const snapshot = JSON.parse(await readFile(new URL('../data/catalogue.json', import.meta.url)));
const ask = (job) => recommend(new Catalogue(snapshot, { offline: true }), job);
const answerOf = (a) => a.status === 'no_match' ? 'none' : a.status === 'needs_clarification' ? 'clarify' : a.pick.type === 'tool' ? `tool:${a.pick.id}` : a.pick.slug;
// Everyday requests, each with every answer that would serve the person (several looks can fit one brief).
const { cases } = JSON.parse(await readFile(new URL('./request-cases.json', import.meta.url)));
for (const c of cases) test(`request: ${c.job}`, async () => {
  const a = await ask(c.job);
  assert.ok(c.accept.includes(answerOf(a)), `${answerOf(a)} is not one of ${c.accept.join(', ')}`);
  if (a.status !== 'needs_clarification') assert.equal(a.reasons.match(/[.!?](?:\s|$)/g)?.length, 2, a.reasons);
  if (a.status === 'recommend') { assert.ok(a.install_prompt); assert.ok(!a.reasons.includes('matches the requested job'), a.reasons); }
});
test('every published skill has a route, and every route a published skill', () => {
  const slugs = snapshot.skills.map((s) => s.slug).sort();
  assert.deepEqual([...new Set(Object.values(preferred))].sort(), slugs);
});
for (const [job, budget] of [['A website for our app, keep it free', true], ['A website for our app with a free trial', false]])
  test(`free as a budget, not a product fact: ${job}`, async () => { const a = await ask(job); assert.equal(a.pick.free, true); assert.ok(budget || a.status === 'recommend'); });
test('a wish for free still offers the only fitting look, and says it is Pro', async () => {
  const a = await ask('A dark website for our SaaS. Budget: prefer free.');
  assert.equal(a.pick.slug, 'night-shift-saas-site');
  assert.ok(a.notes.some((n) => n.includes('this pick is Pro')));
});
test('a free-only budget moves to the free film that still does the job, and says so', async () => {
  const a = await ask('Explain what our product does in a free video');
  assert.equal(a.pick.slug, 'product-film');
  assert.ok(a.notes.some((n) => n.includes('over your budget')));
});

test('every named deliverable and website look leads to a published skill or tool', async () => {
  const run = (wanted) => recommend(new Catalogue(snapshot, { offline: true }), 'For our product.', undefined, wanted);
  for (const deliverable of Object.keys(deliverables)) { const a = await run({ deliverable }); assert.ok(a.pick, `${deliverable}: ${a.reasons}`); }
  for (const [site_look, slug] of Object.entries(siteLooks)) assert.equal((await run({ deliverable: 'website', site_look })).pick.slug, slug);
  assert.deepEqual(Object.values(siteLooks).sort(), snapshot.skills.filter((s) => s.kind === 'web').map((s) => s.slug).sort());
});
test('the named deliverable beats the wording, and budget and shape still count', async () => {
  const run = (job, wanted) => recommend(new Catalogue(snapshot, { offline: true }), job, undefined, wanted);
  assert.equal((await run('Circle the best bits of this screen', { deliverable: 'screenshot with parts pointed out' })).pick.id, 'screenshot-callout-maker');
  assert.equal((await run('A dark site for our SaaS. Budget: free only.', { deliverable: 'website', site_look: 'dark, interface rises into place' })).status, 'no_match');
  assert.equal((await run('App Store video, square', { deliverable: 'App Store preview video' })).status, 'no_match');
  const a = await run('A colorful site for our app, free only', { deliverable: 'website', site_look: 'colorful tiles' });
  assert.equal(a.pick.free, true); assert.ok(a.notes.some((n) => n.includes('Modular') || n.includes('closest match')));
});
