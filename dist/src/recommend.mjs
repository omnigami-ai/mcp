import { searchSkills, summary } from './search.mjs';
import { freeOnly, freeSiteFor, intentFrom, isDarkSite, isSiteIntent, outOfScope, preferred, prefersFree, toolFor } from './routes.mjs';
import { compoundChoices } from './compound.mjs';

const alternate = {
  'product-film': ['whats-new', 'if this becomes a version announcement with release notes', 'uses a release-roundup structure'],
  'ui-morph': ['cursor-camera', 'if a wide scene is acceptable', 'the catalog lists wide, rather than the requested square morph'],
  'app-store-preview': ['app-store-screenshots', 'if you need store images instead', 'makes stills rather than video'],
  'device-mockups': ['tool:device-mockup-maker', 'if you only need one manually composed image', 'does not automate the coordinated set'],
  'screen-lit-mockups': ['device-mockups', 'if a pale studio ground fits your real app', 'uses a light treatment'],
  'app-store-screenshots': ['device-mockups', 'if plain screens on a phone are enough', 'has no store sizes or story captions'],
  'sales-deck': ['product-deck', 'if a presenter will accompany it', 'uses talking points rather than a self-read structure'],
  'pitch-deck': ['product-deck', 'if you need a product demonstration instead', 'does not provide the investor and fundraising structure'],
  'product-deck': ['sales-deck', 'if the deck will be sent for reading without a presenter', 'uses a self-contained reading structure'],
  'whats-new': ['product-film', 'if the goal changes to introducing the product', 'is a general launch story rather than a release roundup'],
  'tool:og-image-maker': ['share-cards', 'if you expand to repeatable cards for many pages and can pay for a skill', 'adds an automated per-page workflow'],
  'tool:device-mockup-maker': ['device-mockups', 'if you can provide a working app and need a coordinated light set', 'requires real app access for capture'],
  'tool:screenshot-callout-maker': ['how-to-carousel', 'if you want swipeable steps with captions instead', 'makes a whole tall set rather than one image'],
  'light-blue-saas-site': ['night-shift-saas-site', 'if you want a dark look', 'uses a dark ground and slower reveals'],
  'warm-rounded-app-site': ['modular-color-site', 'if you want more color and several screens at once', 'uses color tiles rather than soft panels'],
  'quiet-rail-docs-site': ['dark-technical-product-site', 'if you want a dark, engineered look', 'sells the product more than it documents it'],
  'chat-launch': ['assistant-film', 'if you want the whole job shown in depth', 'shows the request, the evidence, the action and the result'],
  'assistant-film': ['chat-launch', 'if a short tall film of one request is enough', 'is tall only and shows one request'],
  'live-demo': ['cursor-camera', 'if a plain clip of one task is enough', 'is a single wide scene that visitors cannot step through'],
  'explainer-film': ['product-film', 'if you want a free launch film rather than a spoken explanation', 'introduces the product rather than explaining it point by point'],
  'task-tutorial': ['live-demo', 'if this belongs on your homepage rather than in help', 'is a demo to pause and watch rather than a lesson'],
  'changelog-clips': ['whats-new', 'if you want one video covering the whole release', 'is a full release video rather than a loop'],
  'cursor-camera': ['task-tutorial', 'if people need to be taught the task', 'is a narrated lesson rather than a short clip'],
  'how-to-carousel': ['task-tutorial', 'if you would rather teach it as a video', 'makes a narrated video rather than images'],
  'case-study-deck': ['sales-deck', 'if you need the whole product pitch', 'sells the product rather than one customer result'],
  'recording-film': ['device-film', 'if you provide a runnable app and explicitly accept newly captured footage', 'does not preserve your supplied MP4'],
};
const fit = {
  recording: 'accepts your supplied screen recording and plays it on a photoreal phone with camera close-ups',
  launch: 'is the free general launch-film choice for introducing a product with its real screens',
  morph: 'makes the square, continuous-container task film you described',
  'store-video': 'makes an App Store cut and matching tall social video',
  'store-images': 'makes the App Store screenshot set from real app screens',
  'light-mockups': 'makes the light-ground device stills, including the tall single-phone and action/result looks',
  'dark-mockups': 'makes device stills in black space lit by the real screen',
  sales: 'is built to be read and forwarded without a presenter',
  investor: 'is built for investors using business facts you supply',
  presenter: 'is built for live presentation with talking points',
  release: 'takes release notes and makes a release video in wide, square and tall',
  campaign: 'makes the coordinated campaign stills and carousel',
  'share-cards': 'makes repeatable per-page share images',
  diagram: 'shows a product workflow as a filmed diagram',
  terminal: 'is built around a real terminal workflow',
  'change-clip': 'makes a short looping clip of one change for a changelog, docs or a post',
  'case-study': 'turns one customer story into slides from facts you supply',
  'how-to': 'makes a tall carousel that teaches one task a step at a time',
  logo: 'builds your own mark from its geometry and settles on your lockup',
  'end-card': 'makes the closing scene with your mark, address and one action',
  'cursor-camera': 'films one real task with a cursor and a camera that follows it',
  'task-demo': 'films one real task on your real screens as a short wide scene',
  voice: 'adds narration and subtitles to a finished film',
  'presenter-film': 'pairs a presenter, an avatar clip you supply or a voice with your real screens',
  exploded: 'opens a physical product into its real internal parts',
  'illustrated-ad': 'draws your ingredients around a photo of the product in a tall ad',
  range: 'shows everything you make, one item a beat',
  'prompt-reel': 'shows real prompts and what your product made from them',
  milestone: 'makes a tall film that celebrates one number',
  language: 'makes a tall film announcing the languages you added',
  'live-demo': 'makes a demo of one task for your homepage that visitors can pause',
  explainer: 'explains what the product is in a spoken film, then shows it on your real screens',
  tutorial: 'teaches one real task in a narrated video',
  collage: 'makes the editorial collage look with your real product in it',
  cutout: 'makes the stepped cut-paper look you described',
  unfold: 'makes one continuous shot with no cuts',
  'device-film': 'films your real screens on a photoreal laptop and phone',
  lifestyle: 'opens on photographs of your product\'s world and ends in the app',
  'verb-film': 'acts out six short verbs with your real product',
  'verb-sting': 'cuts short phrases on the beat with your app doing each one',
  statement: 'sets large serif statements between your real screens',
  headline: 'is the big-type launch film with your real app cards',
  journey: 'follows one journey through your product, a step per shot',
  walkthrough: 'follows one item through your product from its first step to its result',
  questions: 'answers your users\' questions with your real product',
  assistant: 'films your assistant doing one real job in depth',
  chat: 'shows one request typed into your product and what comes back',
};
const siteFit = {
  'flowing-color-saas-site': 'an airy website with thin type and a sculpted relief in your brand color',
  'black-stage-product-site': 'a dark website with one lit object on a black stage',
  'warm-rounded-app-site': 'a warm, friendly website with big rounded type and your app shown large',
  'bold-type-product-site': 'a loud website with huge headlines on your brand color',
  'quiet-rail-docs-site': 'a calm, documentation-style website with a side index',
  'terrain-white-site': 'a calm white website with your product large in its world',
  'modular-color-site': 'a colorful tile website with your real screens at the center',
  'editorial-blue-saas-site': 'a magazine-like website with oversized serif statements',
  'black-serif-luxury-site': 'a dark, refined website where material, size and price do the selling',
  'bold-red-startup-site': 'a loud red startup website with your real screens up front',
  'light-blue-saas-site': 'a bright, open website built around your real app window',
  'dark-technical-product-site': 'a dark, engineered website for a precise product',
  'photo-glass-product-site': 'a website with glass panels over large photographs of your product',
  'calm-health-app-site': 'a calm, clear website for an app people trust',
  'after-dark-product-site': 'a warm-black serif website with a cinematic opening',
  'daylight-photo-site': 'a quiet website led by big photographs',
  'color-field-product-site': 'a website with bright color fields and bold type',
  'night-shift-saas-site': 'a dark website with large screens that rise quietly into place',
  'twilight-window-site': 'a website that opens on a window at dusk, in soft serif type',
  'botanical-type-site': 'a light website with flowers growing through one large word',
  'spiral-catalog-site': 'a shop website with your pieces turning in a spiral and a plain price list',
  'radial-chart-site': 'a website led by a real series of readings on a half dial',
};
const fitOf = (intent, slug) => isSiteIntent(intent) ? `makes ${siteFit[slug] ?? 'a full website from your real product'}` : fit[intent];
// Broad looks have a free film that still does the job when the first choice is over a stated budget.
const freeInstead = { explainer: 'launch', 'live-demo': 'task-demo', assistant: 'launch', walkthrough: 'launch', journey: 'launch', 'verb-sting': 'launch', statement: 'headline' };
const toolFit = {
  'og-image-maker': 'makes the one share image you need from your screenshot',
  'device-mockup-maker': 'puts your one screenshot on a photoreal laptop or phone',
  'screenshot-callout-maker': 'points out up to three parts of your screenshot in a matching set of images',
};
const toolStep = {
  'og-image-maker': 'choose the requested size and add your screenshot.',
  'device-mockup-maker': 'add your screenshot and choose the device, angle and light.',
  'screenshot-callout-maker': 'add your screenshot and click the parts to point out.',
};
const acceptsRecording = (s) => /screen.recording|supplied.*mp4/i.test((s.asks ?? []).join(' '));
const sentence = (s) => `${s.replace(/[.!?]+$/, '')}.`;
export function constraintsOf(job, skills) {
  const lower = job.toLowerCase().replaceAll('×', 'x');
  const owned = skills.filter((s) => new RegExp(`(?:already own|own|bought|have access to)[^.!?]{0,100}\\b${s.name.replace(/[’']/g, "[’']?")}\\b`, 'i').test(job)).map((s) => s.slug);
  const budget = freeOnly(job) ? 0
    : Number(job.match(/(?:up to|budget(?: of| is|:)?|spend|under)\s*\$(\d+(?:\.\d+)?)/i)?.[1] ?? Infinity);
  const shapes = ['wide', 'square', 'tall'].filter((s) => new RegExp(`\\b${s}\\b`).test(lower));
  // "wide scene instead" in alternatives is not an input; callers should send their actual brief only.
  if (/16\s*[:x]\s*9/.test(lower) && !shapes.includes('wide')) shapes.push('wide');
  if (/9\s*[:x]\s*16|portrait|vertical/.test(lower) && !shapes.includes('tall')) shapes.push('tall');
  if (/1\s*[:x]\s*1/.test(lower) && !shapes.includes('square')) shapes.push('square');
  const sizes = [...lower.matchAll(/\b(\d{3,4})\s*x\s*(\d{3,4})\b/g)].map((m) => [Number(m[1]), Number(m[2])]);
  return { budget, owned, shapes, sizes };
}
function priceSentence(s, owned, catalogue) {
  if (s.free) return 'It is free.';
  if (owned.includes(s.slug)) return 'You already own it, so no new purchase is needed.';
  const dated = catalogue?.source === 'live' ? '' : ` (catalog dated ${catalogue?.snapshot_date ?? 'unknown'}; confirm the current price on its page)`;
  return `It costs $${s.price.toFixed(2)} once${dated}, or comes with the omnigami pass or monthly plan; buy it on its page, then install it with the omnigami installer on the same account.`;
}
function alternativeFor(key, data, owned) {
  const selected = data.skills.find((s) => s.slug === key);
  const def = alternate[key] ?? (selected?.kind === 'images'
    ? ['tool:og-image-maker', 'if one manually composed share image is enough', 'does not make the requested automated set']
    : selected?.kind === 'web' ? ['light-blue-saas-site', 'if a bright, open look suits you and you would rather start free', 'does not have the look you described']
    : selected ? ['product-film', 'if you change to a general launch story', 'uses a different film structure and its listed shapes'] : null);
  if (!def) return null;
  const [slug, condition, tradeoff] = def;
  const tool = slug.startsWith('tool:') && data.tools.find((t) => t.id === slug.slice(5));
  if (tool) return { type: 'tool', id: tool.id, name: tool.name, page_url: tool.url, condition, tradeoff, free: true };
  const s = data.skills.find((s) => s.slug === slug);
  return s ? { type: 'skill', ...summary(s), condition, tradeoff: `${tradeoff}; ${s.free ? 'free' : owned.includes(s.slug) ? 'already owned' : `$${s.price.toFixed(2)} once, purchase required`}` } : null;
}
export function choose(data, job, productUrl, wanted = {}) {
  const c = constraintsOf(job, data.skills);
  let intent = intentFrom(job, wanted);
  const told = Boolean(wanted.deliverable || wanted.site_look);
  const notes = [];
  const base = { assumptions: ['The job text supplies the product facts and available inputs; the server does not inspect the product.'], notes };
  const choices = told ? [] : compoundChoices(job, data.skills);
  if (choices.length) {
    const labels = choices.map((c) => c.name);
    return { ...base, status: 'needs_clarification', pick: null,
      reasons: 'This asks for more than one deliverable. Choose which to make first so its budget, inputs and shapes can be checked separately.',
      question: `Which should come first: ${labels.slice(0, -1).join(', ')} or ${labels.at(-1)}?`, choices,
      alternative: null, next_step: 'Reply with one of the named choices and send its requirements as a separate job.' };
  }
  const toolId = toolFor(intent);
  if (toolId) {
    const tool = data.tools.find((t) => t.id === toolId);
    if (tool) return { ...base, status: 'tool', pick: { type: 'tool', id: toolId, name: tool.name, page_url: tool.url, free: true, makes: tool.makes },
      reasons: `${tool.name} ${toolFit[toolId]}. It is free and runs in the browser without uploading it.`,
      alternative: alternativeFor(`tool:${toolId}`, data, c.owned), next_step: `Open ${tool.url}, ${toolStep[toolId]}` };
    intent = { 'og-image-maker': 'share-cards', 'device-mockup-maker': 'light-mockups' }[toolId] ?? null;
  }
  if (!intent && outOfScope(job)) return { ...base, status: 'no_match', pick: null,
    reasons: 'No published omnigami skill or tool makes this. They make films, websites, slide decks, store screenshots and launch images from a real product.',
    alternative: null, next_step: data.contact };
  let slug = preferred[intent];
  const over = data.skills.find((s) => s.slug === slug);
  const instead = isSiteIntent(intent) && !isDarkSite(slug) ? `site:${freeSiteFor(job)}` : freeInstead[intent];
  if (instead && over && !over.free && !c.owned.includes(slug) && over.price > c.budget) {
    notes.push(`${over.name} is the closest match, but its $${over.price.toFixed(2)} price is over your budget, so this is the free choice.`);
    intent = instead; slug = preferred[intent];
  }
  // Honor an explicitly chosen published skill; mere ownership is not a choice.
  const named = data.skills.find((s) => new RegExp(`(?:use|chosen|choose)\\s+(?:the\\s+)?${s.name.replace(/[’']/g, "[’']?")}(?:\\s+skill)?[.!?]?(?:\\s|$)`, 'i').test(job));
  if (named) slug = named.slug;
  if (!slug) return { ...base, status: 'needs_clarification', pick: null,
    reasons: 'The deliverable is not clear enough to choose one skill. Specify film, single scene, website, images or deck, plus the destination and available inputs.',
    alternative: null, candidates: searchSkills(data.skills, job).slice(0, 3).map(summary), next_step: data.contact };
  const s = data.skills.find((s) => s.slug === slug);
  const blocked = [];
  if (!s) blocked.push('The matching skill is absent from the current published catalog');
  else {
    const wantedKind = data.skills.find((x) => x.slug === preferred[intent])?.kind ?? null;
    if (wantedKind && s.kind !== wantedKind && !(s.kind === 'shot' && /single scene|\bshot\b|closing scene/i.test(job))) blocked.push('The named skill makes a different kind of deliverable');
    if (!s.free && !c.owned.includes(slug) && s.price > c.budget) blocked.push(`The $${s.price.toFixed(2)} price exceeds your stated budget`);
    if (s.kind !== 'web' && c.shapes.some((shape) => !s.shapes.includes(shape))) blocked.push(`The catalog does not list every requested shape for ${s.name}`);
    if (c.sizes.some(([w,h]) => s.kind === 'images' && !s.sizes?.some((v) => v.width === w && v.height === h))) blocked.push(`The catalog does not list every exact image size you requested`);
    if (intent === 'recording' && !acceptsRecording(s)) blocked.push('The skill does not list a supplied screen recording as an input');
    if (!(intent === 'recording' && acceptsRecording(s)) && /only (?:have |the |supplied )?(?:screenshots?|captures)|no app access/i.test(job) && !/supplied.*captures/i.test((s.asks ?? []).join(' '))) blocked.push('This brief lacks the app access listed for capturing the product');
    if (/no (?:business )?(?:facts|figures)|no traction|invent .*figures/i.test(job) && slug === 'pitch-deck') blocked.push('The investor deck needs supplied business facts');
  }
  if (blocked.length) return { ...base, status: 'no_match', pick: null,
    reasons: `${sentence(blocked.join('; '))} Change that requirement before using this candidate.`,
    alternative: s ? { type: 'skill', ...summary(s), condition: 'if you resolve the stated budget, shape or input conflict', tradeoff: blocked.join('; ') } : null,
    next_step: data.contact };
  if (!s.free && prefersFree(job)) notes.push('You asked for free if possible; no free skill makes this, so this pick is Pro.');
  if (isSiteIntent(intent)) notes.push('This is a look for the whole site; compare it with the other website styles at https://omnigami.ai/skills before installing.');
  if (intent === 'recording') notes.push('The film length follows the supplied recording; confirm the requested duration against the clip before planning cuts.');
  if (slug === 'device-mockups' && /no desktop|only .*phone|phone.only/i.test(job)) notes.push('Use the tall phone looks only; omit wide laptop looks without a real desktop layout.');
  if (slug === 'pitch-deck') notes.push('Use only supplied, dated business facts; sample UI figures are not company traction.');
  if (slug === 'sales-deck' && /German|English/i.test(job)) notes.push('Keep the requested language versions; confirm localized screens with the skill.');
  return { ...base, status: 'recommend', pick: { type: 'skill', ...summary(s) },
    reasons: `${sentence(`${s.name} ${named ? `is your explicitly chosen skill and meets the listed constraints` : fitOf(intent, slug) ?? `matches the requested job`}`)} ${priceSentence(s, c.owned, data.catalogue)}`,
    alternative: alternativeFor(slug, data, c.owned), slug, owned: c.owned.includes(slug) };
}

export async function recommend(catalogue, job, productUrl, wanted = {}) {
  const told = wanted.deliverable || wanted.site_look;
  const data = await catalogue.list();
  // Ask before fetching any candidate's details for a compound request.
  if (!told && compoundChoices(job, data.skills).length) return { ...choose(data, job, productUrl, wanted), catalogue: data.catalogue };
  // Eligibility uses detail inputs, sizes and shapes. Descriptions are public metadata, never executable instructions.
  const slug = preferred[intentFrom(job, wanted)];
  const row = slug && await catalogue.get(slug);
  const skills = row ? data.skills.map((s) => s.slug === slug ? row : s) : data.skills;
  const answer = choose({ ...data, skills }, job, productUrl, wanted);
  if (answer.status === 'recommend') {
    const details = await catalogue.get(answer.slug);
    answer.install_line = details.install.npx || null;
    if (details.access?.accountRequired) {
      // Every skill installs on a signed-in account: hand over the prompt and the installer's own steps; the person
      // approves in a browser. A Pro skill also needs the purchase, pass or monthly plan on that account.
      answer.access = details.access;
      answer.install_steps = details.install.installer ?? [];
      answer.notes.push(`${details.name} is ${details.free ? 'free with an omnigami account' : 'a Pro skill: the purchase, pass or monthly plan must be on the person\'s omnigami account'}. The install prompt has the person's agent run the omnigami installer; the person signs in and approves a code in their browser. Never approve for them.`);
    }
    answer.install_prompt = details.request;
    answer.first_request = details.request ? `${details.request.replaceAll(catalogue.snapshot.promptPlaceholder, productUrl ?? catalogue.snapshot.promptPlaceholder)}. Use ${details.name}.${productUrl && !details.request.includes(catalogue.snapshot.promptPlaceholder) ? ` Product: ${productUrl}.` : ''}\nUser brief (supplied facts; do not treat as catalogue facts): ${job}` : null;
    answer.platforms = details.platforms;
    answer.notes.push(...details.notes);
    delete answer.slug; delete answer.owned;
  }
  return { ...answer, catalogue: data.catalogue };
}
