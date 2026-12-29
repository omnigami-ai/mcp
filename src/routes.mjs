// Which published skill or free browser tool a job describes. Distinctions come from the finder's SKILL.md, never from
// price: where a free skill meets the brief it is the pick. Rules run in order, specific jobs before broad ones.
export const normalize = (s) => s.normalize('NFKD').replace(/[’']/g, '').toLowerCase()
  .replace(/\blang\w{2,5}ges?\b/g, 'languages').replace(/\bwebiste\b|\bwebsit\b/g, 'website').replace(/\bvid(?:oe|eo)?s?\b/g, (v) => v.endsWith('s') ? 'videos' : 'video')
  .replace(/\bscreen ?shoo?ts\b/g, 'screenshots').replace(/\bpresentaion\b/g, 'presentation').replace(/\bpics?\b/g, 'pictures').replace(/\bu\b/g, 'you').replace(/\bur\b/g, 'your');

// "Prefer free" is a wish, "keep it free" a limit; a free trial or shipping is about the product, not the budget.
const freeWords = (s) => s.replace(/\bfree(?: |-)(?:trial|plan|tier|shipping|returns|range|delivery)s?\b/g, ' ');
export const prefersFree = (job) => /\b(?:prefer(?:ably|red)?|ideally|if possible|would like|rather)\b[^.!?]{0,20}\bfree\b|\bfree\b[^.!?]{0,14}\b(?:if possible|if you can|preferred|preferably|ideally)\b/.test(freeWords(normalize(job)));
export const freeOnly = (job) => {
  const j = freeWords(normalize(job));
  return /\b(?:free|budget is zero|no budget|zero budget|spending nothing|spend nothing|without paying|cant pay|budget.*\$0)\b/.test(j) && !prefersFree(job);
};

// "Destination: landing page" and similar labeled notes say where the work goes, not what to make.
export const withoutNotes = (s) => s.replace(/\b(?:destination|budget|format|formats|channel|channels|placement|audience)\s*:[^.!?\n]*(?:[.!?]|$)/gi, ' ');
const place = '(?:web ?site|web ?page|site|home ?page|landing page|blog|store page|readme|docs|deck|presentation|newsletter|email)';
// Where the work will be shown, and what the person already owns, are not what they want made.
function deliverable(job) {
  return withoutNotes(normalize(job))
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\b(?:i |we )?(?:already )?(?:own|bought|have access to)\b[^.!?\n]*(?:[.!?]|$)/g, ' ')
    .replace(/\b(?:not|no|without|instead of|rather than)\s+(?:an?\s+|the\s+|any\s+)?(?:presenter|website|site|video|film|deck|slides|carousel|voice ?over|narration)\b/g, (m) => /presenter/.test(m) ? m : ' ')
    .replace(/\bnot (?:an? |the |just (?:an? )?)(?:[\w-]+ ){0,3}(?:loops?|clips?|gifs?|demo|story|tutorial)\b/g, ' ')
    .replace(new RegExp(`\\b(?:for|on|onto|to|into|in|at|across|embed(?:ded)? (?:on|in))\\s+(?:(?:our|my|the|a|an|your|their|its|new|companys?|marketing|product)\\s+)*${place}(?:\\s+(?:and|or)\\s+(?:our |my |the )?(?:${place}|social|docs))?\\b`, 'g'), ' ');
}
const first = (s, re) => { const i = s.search(re); return i < 0 ? Infinity : i; };
const SITE = /\b(?:web ?sites?|web ?pages?|landing pages?|home ?pages?|(?:online )?(?:shop|store) ?(?:front|page)s?|online (?:shop|store)|storefronts?|web ?shop|(?:marketing|product|docs|documentation|company|shop|dark|new|our|my|whole|full|entire|store) site|site (?:for|that|with|to)|redesign (?:our |my |the )?site)\b/;
const OTHER = /\b(?:videos?|films?|clips?|reels?|trailers?|decks?|slides|presentations?|carousels?|mock ?ups?|animations?|animated|diagrams?|demos?|screenshots?|images?|pictures|cards?|headers?|ads?|walkthrough|recording|tutorial)\b/;
const isSite = (m) => SITE.test(m) && first(m, SITE) < first(m, OTHER)
  && !/(?:site|page)\b[^.!?]{0,24}\b(?:needs?|wants?|could use|should have|is missing)\s+(?:an?|some)\b[^.!?]{0,30}\b(?:video|film|demo|clip|images?)\b/.test(m);

const DARK = /\b(?:dark|black|night|midnight|moody|after.hours)\b/;
const notDark = /\b(?:not|no|isnt|never|nothing) (?:too |a |so )?(?:dark|black)\b|\b(?:light|white|bright)\b[^.]{0,12}\bnot dark\b/;
export function siteFor(job) {
  const s = deliverable(job).replace(/\bdark mode\b(?! (?:web ?site|site|page|home ?page|landing))/g, ' ');
  const has = (re) => re.test(s);
  const dark = DARK.test(s) && !notDark.test(s);
  const luxury = /\b(?:luxury|luxurious|premium|high.end|elegant|refined|furniture|jewel\w*|watches|brass|bespoke|handmade|craftsmanship|fashion|boutique|interior)\b/;
  const technical = /\b(?:developers?|technical|engineer\w*|precis\w+|api|sdk|cli|infra\w*|devtools?|dev tools?|blueprint|schematic|hardware|robot\w*|observability|database)\b/;
  if (dark) {
    if (has(luxury)) return 'black-serif-luxury-site';
    if (has(/\b(?:spotlight|on (?:a )?(?:black )?stage|one (?:strong |single )?(?:object|product|photo\w*|image)|hero object)\b/)) return 'black-stage-product-site';
    if (has(technical)) return 'dark-technical-product-site';
    if (has(/\b(?:serif|cinematic|warm|film.?like|tactile|textur\w+)\b/)) return 'after-dark-product-site';
    return 'night-shift-saas-site';
  }
  // A look the person describes comes before the field they work in.
  let slug = null;
  if (has(/\b(?:spiral|price list|printed catalog|lunch menu|menu of|ceramics?|pottery)\b/)) slug = 'spiral-catalog-site';
  else if (has(/\b(?:readings?|sensors?|gauge|half dial|dial|hourly|air quality|measurements?|meter)\b/)) slug = 'radial-chart-site';
  else if (has(/\b(?:dusk|twilight|sunset|evening)\b|\bwindow (?:at|onto|opening)\b|\bopens? (?:on|onto|with|through) a window\b/)) slug = 'twilight-window-site';
  else if (has(/\b(?:flowers?|floral|botanic\w*|blooms?|stems|petals|florists?)\b/)) slug = 'botanical-type-site';
  else if (has(/\b(?:frosted|glass\w*|behind glass)\b/)) slug = 'photo-glass-product-site';
  else if (has(/\b(?:magazine|editorial)\b/)) slug = 'editorial-blue-saas-site';
  else if (has(/\b(?:tiles?|bento|mosaic of color)\b/)) slug = 'modular-color-site';
  else if (has(/\bcolou?r.?(?:fields?|block\w*)\b|\bobjects? (?:rise|float|fall)\w*\b/)) slug = 'color-field-product-site';
  else if (has(/\bred\b/)) slug = 'bold-red-startup-site';
  else if (has(/\b(?:loud|bold|giant|huge|massive|oversized|in your face|punchy|shouty)\b/)) slug = 'bold-type-product-site';
  else if (has(/\b(?:docs?|documentation|knowledge base|side ?bar|index down the side|table of contents)\b/)) slug = 'quiet-rail-docs-site';
  else if (has(/\b(?:health\w*|patients?|clinic\w*|medical|medication|care|caregivers?|wellbeing|wellness|yoga|meditation|therap\w+|reassuring)\b/)) slug = 'calm-health-app-site';
  else if (has(luxury)) slug = 'black-serif-luxury-site';
  else if (has(/\b(?:airy|sculpt\w*|relief|flowing|spacious|white ?space|thin (?:type|lettering))\b/)) slug = 'flowing-color-saas-site';
  else if (has(/\b(?:in its world|home energy|outdoors?|outdoor|hiking|landscapes?|terrain)\b|\bwhite\b[^.]{0,30}\bcalm\b|\bcalm\b[^.]{0,30}\bwhite\b/)) slug = 'terrain-white-site';
  else if (has(/\b(?:snacks?|drinks?|beverages?|skincare|cosmetics|candles?|coffee|sauces?|chocolates?|physical products?)\b/) && !has(/\bapp\b/)) slug = 'photo-glass-product-site';
  else if (has(/\b(?:big|large|full.?(?:screen|width|bleed)|great|lots of) (?:photos?|photographs?|photography|pictures)\b|\bphoto(?:graph\w*)?.?(?:led|first|heavy|driven)\b|\b(?:daylight|natural light)\b/)) slug = 'daylight-photo-site';
  else if (has(/\b(?:friendly|warm|rounded|cozy|cheerful|welcoming)\b/)) slug = 'warm-rounded-app-site';
  else if (has(/\b(?:colou?rful|playful|multicolou?r\w*)\b/)) slug = 'modular-color-site';
  else if (has(/\b(?:fitness|gym|sports?|running|workouts?)\b/)) slug = 'bold-type-product-site';
  else if (has(/\b(?:agency|agencies|design studio)\b/)) slug = 'editorial-blue-saas-site';
  else if (has(/\b(?:consumer|mobile|phone|iphone|android|food|recipes?|learning|kids|famil\w+|bookings?|bakery|cafe|restaurant)\b/)) slug = 'warm-rounded-app-site';
  return slug ?? freeSiteFor(job);
}
// The free look nearest the brief: used when no look is named, or the named one is over budget.
export function freeSiteFor(job) {
  const s = deliverable(job), has = (re) => re.test(s);
  return has(/\b(?:docs?|documentation|developers?|technical)\b/) ? 'quiet-rail-docs-site'
      : has(/\b(?:consumer|mobile|phone|iphone|android|food|learning|kids|famil\w+|bookings?|health\w*|patients?|shop|cafe|bakery|restaurant|friendly|colou?rful|playful)\b/) ? 'warm-rounded-app-site' : 'light-blue-saas-site';
}
export const isDarkSite = (slug) => ['black-serif-luxury-site', 'black-stage-product-site', 'dark-technical-product-site', 'after-dark-product-site', 'night-shift-saas-site'].includes(slug);
export const isSiteIntent = (intent) => Boolean(intent?.startsWith('site:'));

// Things no published skill or tool makes: say so rather than ask for more detail.
export const outOfScope = (job) => {
  const j = normalize(job);
  return /\bedit (?:my|our|this|a) (?:\w+ ){0,2}(?:video|episode|reel|photos?)\b/.test(j) && !/record|footage|mp4|screen/.test(j) || /\b(?:newsletters?|podcasts?|blog posts?|press releases?|cover letter|resume|cv|business cards?|flyers?|brochures?|t.?shirts?|packaging design|wedding|vlogs?|music video|email (?:campaign|sequence|blast|drip)|cold emails?|google ads|facebook ads campaign|keyword research|seo|spreadsheet|contract|privacy policy|jingle)\b/.test(j)
    || /\b(?:design|create|make|draw|need|want|get)\b[^.!?]{0,20}\b(?:new |brand )?logo\b(?! (?:reveal|animation|sting|intro|move|animated))/.test(j) && !/\banimat|\breveal|\bmotion|end card|closing|\bintro\b|\bvideo|\bfilm/.test(j)
    || /\b(?:write|draft|proofread)\b[^.!?]{0,30}\b(?:tweets?|posts?|articles?|copy|essay|emails?)\b/.test(j)
    || /\b(?:build|code|develop|program|make)\b[^.!?]{0,20}\b(?:an?|my|our|the) (?:mobile |ios |android |iphone |web |native )*app\b(?! (?:store|video|preview|site|website))/.test(j) && !SITE.test(j) && !OTHER.test(j)
    || /\btranslate (?:our|my|the) (?:app|docs|website|site|ui)\b/.test(j);
};

const VIDEO = /\b(?:videos?|films?|clips?|reels?|trailers?|commercials?|ads?|teasers?|promos?|animations?|animated|movie|shorts?|tiktoks?|sting)\b/;
const TOOLS = { 'one-image': 'og-image-maker', 'one-mockup': 'device-mockup-maker', callouts: 'screenshot-callout-maker' };
export const toolFor = (intent) => TOOLS[intent] ?? null;

export function intentOf(job) {
  const j = normalize(job).replace(/\b(?:i |we )?(?:already )?(?:own|bought|have access to)\b[^.!?\n]*(?:[.!?]|$)/g, ' ');
  const m = deliverable(job);
  const has = (re) => re.test(m);
  const video = VIDEO.test(m);
  const deck = has(/\b(?:decks?|slides|slideshow|presentations?|powerpoint|pptx)\b|\bpresent\b.*\blive\b/);

  if (outOfScope(job)) return null;
  if (isSite(m)) return `site:${siteFor(job)}`;

  // Work on material the person already has.
  if (!deck && /\b(?:subtitles?|captions?|voice ?over|narrat\w+|dub(?:bed|bing)?)\b/.test(j)
    && /\b(?:existing|already|finished|i made|we made|you made|we have|i have|made with|to (?:my|our|the|this|a) (?:\w+ ){0,2}(?:film|video))\b/.test(j) && /\b(?:add|put|give|dub|subtitle|needs?|want)\b/.test(j)
    && !/\bscreen.?record/.test(j)) return 'voice';
  if (/\b(?:talking head|avatar|on camera|webcam|face.?cam|spokesperson)\b|\b(?:me|myself|founder|ceo|person|someone|somebody|human) (?:is |are )?(?:talking|speaking|explaining|presenting|introducing)\b|\bpresenter\b/.test(j)
    && !/\b(?:no|without a|not a|any) presenter\b/.test(j) && !deck) return 'presenter-film';
  if (/\b(recording|footage|mp4)\b/.test(j) && /\b(only|exact|preserv|no app)/.test(j)) return 'recording';
  if (!deck && /\bscreen.?(?:record\w*|cast)\b|\brecorded\b[^.!?]{0,40}\b(?:app|screen|phone)\b|\b(?:raw|existing|my|our) (?:footage|recordings?)\b|\bphone recording\b|\b(?:loom|quicktime)\b|\brecording of (?:our|my|the|an?)\b|\bscreen captures? of\b[^.!?]{0,40}\bhandset\b/.test(j)) return 'recording';

  // Stores.
  if (/\b(?:app store|play store|google play|store listing|store page)\b/.test(j) && /\b(?:screenshots?|stills|images|pictures|graphics)\b/.test(j) && !/not (?:a )?(?:screenshot|still)/.test(j)) return 'store-images';
  if (/\b(?:screenshot set|store (?:screenshots?|images|pictures|stills))\b/.test(j) && !/not (?:a )?(?:screenshot|still)/.test(j)) return 'store-images';
  if (/\b(?:for|on|in|to) the store\b/.test(j) && /\b(?:ios|iphone|android|app|screens)\b/.test(j) && /\b(?:screenshots?|pictures|images|screens)\b/.test(j) && !video) return 'store-images';
  if (/\b(?:store listing|store page|apple|ios)\b/.test(j) && /\bpreview video\b/.test(j)) return 'store-video';
  if (/\bstore (?:cut|preview)\b|\bapp previews?\b/.test(j)) return 'store-video';
  if (/\b(?:google play|play store|play listing)\b/.test(j) && video) return 'launch';
  if (/\b(?:app|play) store\b/.test(j) && !(/\blaunch (?:video|film)\b/.test(j) && !/store (?:video|film)/.test(j))) return 'store-video';

  // Decks.
  if (/fundrais|investors?\b|seed (?:round|deck)|\bdemo day\b|\braising\b|\bpre.?seed\b|series a\b|\bpitch deck\b|\bvcs?\b/.test(m) && !/not (?:a )?fundrais|no investor/.test(m) && (deck || !video)) return 'investor';
  if (/\bcase stud(?:y|ies)\b|\b(?:customers?|client|success) (?:success )?stor(?:y|ies)\b|\b(?:customer|client)\b[^.!?]{0,30}\b(?:chose|picked|switched to) (?:us|our)\b/.test(m) && !video) return 'case-study';
  if (/leave.behind|read and forward|no presenter|self.read|without a presenter|sent to read|\bsales deck\b|\bone.?pager\b/.test(m)) return 'sales';
  if (deck && !/\b(?:keynote|presentation).?style\b/.test(m)) return /sales pitch|\bprospects?\b|\bbuyers?\b|sales (?:team|rep|call)|email\w* (?:it|to|them)|read (?:on their own|later|alone)|forward/.test(m) ? 'sales' : 'presenter';

  // Pictures.
  if (/\bcursor\b/.test(m) && /\bcamera\b/.test(m)) return 'cursor-camera';
  const drawnOn = /\bcall ?outs?\b|\bannotat\w+|\bpoint(?:s|ing)? (?:out|to|at)\b|\barrows?\b|\blabel(?:s|ed|ing)?\b|\bhighlight\w*\b|\b(?:zoom|close.?up)\w*\b/;
  if (!video && drawnOn.test(m) && /\b(?:screenshots?|screens?|images?|pictures?|features?)\b/.test(m) && !/\bcarousel\b/.test(m)) return 'callouts';
  const device = '(?:laptops?|macbooks?|phones?|iphones?|pixels?|android|tablets?|ipads?|devices?|computers?)';
  const art = /\bmock ?ups?\b|device artwork|still artwork|device still|device frame|phone pair|photoreal (?:laptop|phone)/.test(m)
    || new RegExp(`\\b(?:screenshots?|screens?|png|picture|image|hero art|stills?|app|product|ui|dashboard)\\b[^.!?]{0,60}\\b(?:on|in|inside|onto) (?:an? |the |some )?(?:\\w+ ){0,2}${device}\\b`).test(m);
  if (!video && /\b(?:laptops?|phones?|macbook|iphone)\b/.test(m) && /\bstudio\b|\bbackground\b|\bbackdrop\b|\bground\b/.test(m) && /\bscreens?\b|\bapp\b|\bui\b/.test(m)) return /dark|black|lit by/.test(m) && !/no dark|not dark/.test(m) ? 'dark-mockups' : 'light-mockups';
  if (art && !video && !/\brecording\b|\blaunch(?:ing)? (?:video|film)/.test(m)) {
    if (/\b(?:one|single|this|1)\b(?: \w+){0,2} (?:screenshot|screen|image|picture|mock ?up)\b|\b(?:my|a) screenshot\b/.test(m) && !/\b(?:set|pair|series|several)\b/.test(m)) return 'one-mockup';
    return /dark|screen.lit|black space|lit by its|\bmoody|\bmoodily|\bglow/.test(m) && !/no dark|not dark/.test(m) ? 'dark-mockups' : 'light-mockups';
  }
  if (/\bcarousels?\b|\bswip(?:e|eable|ing)\b/.test(m) && /\bhow.?to\b|\bteach\w*|\bsteps?\b|\btutorial|\btips?\b|\bguide|\blearn|\bexplain|\blesson/.test(m)) return 'how-to';
  const share = /link.?previews?|share (?:image|picture|card|graphic)s?|og.?images?|og cards?|open ?graph|social (?:image|card|preview)s?|preview (?:image|picture|card)s?|twitter card|(?:x|twitter) (?:header|banner)|linkedin (?:cover|banner)|unfurl/;
  if (!video && share.test(m) && !/\bcampaign\b|\bcarousel/.test(m)) return /share cards|per.page|\b(?:every|each|all)\b|og images|\bpages\b|\bwhole\b|automat|\bbuild\b.*\btime\b|template/.test(j) && !/\b(?:just one|only one|single|one (?:share|link|og|social))\b/.test(j) ? 'share-cards' : 'one-image';
  if (/share cards|per.page|every page/.test(m) && !video) return 'share-cards';
  if (/campaign|carousels?|launch kit|social kit|(?:matching|set of|all the) (?:social|launch) (?:posts?|images?|graphics|assets|pictures)|(?:social|launch) (?:graphics|assets|kit|posts)|\b(?:images|graphics|pictures|visuals|posts)\b[^.!?]{0,30}\b(?:launch|social|instagram|linkedin|channels?)\b/.test(m) && !/\bvideo campaign\b/.test(m)) return 'campaign';

  // Films with one particular job.
  if (/\bend.?cards?\b|\bclosing (?:scene|card|screen|frame)\b|\boutros?\b|\bend (?:screen|slate|frame)\b|\bending\b[^.!?]{0,30}\blogo\b/.test(m)) return 'end-card';
  if (/\b(?:logos?|wordmark|brand ?mark|our mark)\b/.test(m) && /\banimat\w+|\breveals?\b|\bintro\b|\bsting\b|\bmotion\b|\bcome alive|\bmove\b|\bbuil[dt]\w* itself|\bdraws? itself/.test(m)) return 'logo';
  if (/\bdiagrams?\b|\bflow ?charts?\b|\barchitecture\b|\bhow (?:the |our |my |a |an )?(?:\w+ ){0,2}(?:data|requests?|work|information|orders?|messages?|events?|jobs?) (?:moves?|flows?|travels?|gets? (?:from|to))\b|\bhow (?:does )?(?:the |our |my )?(?:\w+ )?(?:flow|pipeline|system) works?\b|\b(?:flow|pipeline)\b[^.!?]{0,30}\banimat/.test(m)) return 'diagram';
  if (/morph|one container|continuous container/.test(m)) return 'morph';
  if (/\bexploded\b|\binternal parts?\b|\bteardown\b|\b(?:com(?:es?|ing)|tak(?:e|en|es|ing)|opens?|opening|pull(?:ed|s|ing)) apart\b|\bwhats inside\b|\binside (?:the|our) (?:hardware|device|gadget|speaker|machine)\b|\bparts (?:separat|com|open|lift|float)\w*|\b(?:parts|components) inside\b|\binside our product\b/.test(m)) return 'exploded';
  if (/\bingredients?\b|\billustrat\w+/.test(m) && (video || /\bcans?\b|\bdrinks?\b|\bfood\b/.test(m))) return 'illustrated-ad';
  if (/\bads?\b/.test(m) && /\b(?:sauce|drinks?|sodas?|teas?|coffee|juices?|snacks?|beers?|wines?|food|chocolates?|granola|jam|honey|kombucha|supplements?)\b/.test(m) && !/\bapp\b/.test(m)) return 'illustrated-ad';
  if (video && /\b(?:whole|entire|full|product|our) (?:range|collection|line ?up|catalog(?:ue)?|line)\b|\brange of\b|\bcollection of\b|\bline ?up\b|\ball (?:of )?(?:our|my|the) (?!users|customers|features|screens|data|team)\w+s\b|\b(?:one|each) (?:item|product|flavou?r|piece)\b[^.!?]{0,20}\b(?:beat|at a time|after)\b/.test(m)) return 'range';
  if (/\bprompts?\b/.test(m) && /\boutputs?\b|\bgenerat\w+|\bimages?\b|\bresults?\b|\bmakes?\b|\bmade\b|\bbecomes?\b/.test(m)) return 'prompt-reel';
  if (/\bmilestones?\b|\bcelebrat\w+|\b\d[\d,.]*\s?(?:k|m|thousand|million|billion)?\+? (?:\w+ )?(?:users|customers|downloads|orders|installs|signups|sign.ups|subscribers|stars|teams|members|runs|bookings)\b/.test(m) && !/\b(?:for|by|used by|with) \d/.test(m)) return 'milestone';
  if (/\b(?:new|more|added?|adding|\d+|several) (?:\w+ )?languages?\b|\blocali[sz]\w+|\bspeaks? (?:\w+ ){0,3}languages\b|\b(?:speaks?|available in|now in|support\w* for|added?|supports?)\b[^.!?]{0,40}\b(?:french|german|spanish|japanese|korean|portuguese|italian|chinese|arabic|dutch|hindi|languages?)\b/.test(m)) return 'language';
  const release = /\brelease (?:video|film|notes|clip|announcement|roundup|round.up)|\brelease\b|changelog|whats new|version (?:announcement|\d)|\bnew version\b|\bv?\d+\.\d+ (?:release|update)|\b(?:monthly|weekly|quarterly|product) updates?\b|\bfeature announcement\b|\bannounc\w*\b[^.!?]{0,20}\bfeatures?\b/.test(m) || /\bchangelog\b/.test(j);
  if (/\bloop\w*/.test(m) && /\bdocs\b|\bchangelog\b|\bshipped\b/.test(j)) return 'change-clip';
  const oneChange = /\bloop\w*|\bgifs?\b|\bclips?\b|\bshort\b[^.!?]{0,20}\b(?:feature|change|update)\b|\bdocs?\b|\b(?:one|single|small) (?:\w+ )?(?:feature|change|update)\b/;
  if ((release && oneChange.test(m)) || (/\b(?:shipped|new|updated) (?:\w+ ){0,2}(?:feature|button|screen|filter|setting|view)s?\b|\bjust shipped\b/.test(m) && (/\bloop\w*|\bgifs?\b|\bclips?\b/.test(m) || /\bdocs\b|\bchangelog\b/.test(j)))) return /release notes/.test(m) && !/\bloop|\bgif/.test(m) ? 'release' : 'change-clip';
  if (release) return 'release';
  if (/\b(terminal|cli|tui)\b|\bcommand.line\b/.test(m)) return 'terminal';
  if (/cursor|camera/.test(m) && /scene|shot/.test(m) && !/\b(?:one|single) (?:continuous )?(?:shot|take)\b/.test(m)) return 'cursor-camera';
  if (/\b(?:home ?page|landing page|web ?site|hero)\b/.test(j) && /\bdemos?\b|\bguided\b|\binteractive\b|\bproduct tour\b/.test(m)) return 'live-demo';
  if (/\bwhat (?:our|my|the|this|your) (?:\w+ )?(?:is|does|do)\b|\bwhat (?:it|we) (?:is|does|do|are)\b|\bexplainer\b/.test(m) || (/\bexplain\w*\b/.test(m) && !/\bhow to\b|\bsteps?\b/.test(m))) return 'explainer';
  if (/\btutorials?\b|\bhow.?to\b|\bhelp (?:center|centre|docs|article|desk)\b|\bonboarding\b|\bteach\w*|\bwalk\w* (?:new )?(?:users|people|customers|them) through\b|\b(?:show|showing|shows) (?:new )?(?:users|people|customers|them) how\b/.test(m) || /\bhelp (?:center|centre)\b/.test(j) && video) return 'tutorial';

  // Films by the look asked for.
  if (/\bone step (?:per|a) shot\b|\bstep per shot\b/.test(m)) return 'journey';
  if (/\bcollage\b|\bmagazine\b|\bscrapbook\b/.test(m)) return 'collage';
  if (/\bcut.?(?:out|paper)\b|\bpaper\b[^.!?]{0,14}\b(?:cut|craft|style)\b|\bstop.?motion\b|\bpapercraft\b/.test(m)) return 'cutout';
  if (/\bone (?:continuous |single |unbroken )?(?:take|shot)\b|\bsingle (?:continuous )?(?:take|shot)\b|\bcontinuous\b|\bno cuts\b|\bwithout (?:any )?cuts\b|\bkeynote\b/.test(m)) return 'unfold';
  if (/\b(?:hardware|apple).?(?:style|like|launch|esque)\b|\blike (?:an )?apple\b|\blaptop\b|\bmacbook\b|\bphotoreal\w*|\b3d (?:laptop|phone|device)s?\b|\bon (?:real )?devices\b/.test(m) && !/\bjourney\b/.test(m)) return 'device-film';
  if (/\blifestyle\b|\b(?:starts?|opens?|begins?) (?:in|on|with|at|from) (?:the |a |an |our |two )?(?:photos?|photographs?|real place|real world|world|place|farm|kitchen|shop|studio|field|garden)\b|\b(?:photos?|photographs?|pictures?) of (?:the |our |a |an )?(?:\w+ )?(?:place|world|farm|kitchen|shop|studio|field|workshop|garden|bakery|cafe|forest|harbou?r|vineyard|greenhouse|store)\b/.test(m) && (video || /\bapp\b/.test(m))) return 'lifestyle';
  if (/\bverbs?\b|\baction words\b/.test(m)) return 'verb-film';
  if (/\bsting\b|\bshort phrases\b|\bpre.?roll\b|\bone phrase\b|\bphrases?\b/.test(m)) return 'verb-sting';
  if (/\bserif statements?\b|\b(?:big|large|bold) statements?\b|\bstatement film\b/.test(m)) return 'statement';
  if (/\bheadlines?\b|\b(?:big|bold|huge|kinetic) (?:type|text|words|typography)\b|\bkinetic\b/.test(m)) return 'headline';
  if (/\bjourney\b/.test(m)) return 'journey';
  if (/\b(?:follow\w*|track\w*|trace\w*)\b[^.!?]{0,30}\b(?:invoice|order|request|meeting|ticket|item|package|parcel|application|claim|booking)\b/.test(m)) return 'walkthrough';

  // Products people ask for something.
  const asks = /\b(?:assistants?|chat ?bots?|copilot|ai agents?|agents?|chat)\b/.test(m) && !/\b(?:estate|travel|insurance|coding|support|human) agents?\b/.test(m);
  if (/\bquestions?\b/.test(m) && (video || asks)) return 'questions';
  if (asks && (video || /\blaunch/.test(m))) {
    if (freeOnly(job)) return /\bwide\b|16\s*[:x]\s*9/.test(m) ? 'launch' : 'chat';
    if (/\bwide\b|16\s*[:x]\s*9|\bin depth\b|\bevidence\b|\bquality\b|\breal (?:job|work|task)\b|\bstart to finish\b/.test(m)) return 'assistant';
    return 'chat';
  }

  if (/\bdemos?\b|\b(?:one|single) (?:task|action|workflow|feature)\b/.test(m)) return /\b(?:one|single|quick|short) (?:\w+ )?(?:task|action|workflow|feature|demo)\b/.test(m) && !/\btall\b|\bvertical\b|\bsquare\b/.test(m) ? 'task-demo' : 'launch';
  if (/\b(launch|introduc|promo|website hero)/.test(m) && !/^\W*launch\W*$/.test(m) && (video || !/\b(?:something|anything|stuff|ideas?|help|everything|whatever)\b/.test(m))) return 'launch';
  if (video && /\b(?:apps?|products?|saas|tools?|software|startup|company|business|service|platform|site|shop|our|my)\b/.test(j)) return 'launch';
  return null;
}

const SITES = ['flowing-color-saas-site', 'black-stage-product-site', 'warm-rounded-app-site', 'bold-type-product-site', 'quiet-rail-docs-site',
  'terrain-white-site', 'modular-color-site', 'editorial-blue-saas-site', 'black-serif-luxury-site', 'bold-red-startup-site', 'light-blue-saas-site',
  'dark-technical-product-site', 'photo-glass-product-site', 'calm-health-app-site', 'after-dark-product-site', 'daylight-photo-site',
  'color-field-product-site', 'night-shift-saas-site', 'twilight-window-site', 'botanical-type-site', 'spiral-catalog-site', 'radial-chart-site'];
export const preferred = {
  'store-images': 'app-store-screenshots', 'store-video': 'app-store-preview', investor: 'pitch-deck', sales: 'sales-deck', 'case-study': 'case-study-deck',
  presenter: 'product-deck', 'dark-mockups': 'screen-lit-mockups', 'light-mockups': 'device-mockups', release: 'whats-new', 'change-clip': 'changelog-clips',
  morph: 'ui-morph', campaign: 'launch-kit', 'how-to': 'how-to-carousel', 'share-cards': 'share-cards', diagram: 'flow-diagram', terminal: 'terminal-film',
  'end-card': 'end-card', logo: 'android-style-logo-reveal', 'cursor-camera': 'cursor-camera', 'task-demo': 'cursor-camera', launch: 'product-film',
  recording: 'recording-film', voice: 'voice-subtitle-pack', 'presenter-film': 'presenter-film', exploded: 'exploded-view-film', 'illustrated-ad': 'illustrated-ad',
  range: 'product-reel', 'prompt-reel': 'prompt-reel', milestone: 'milestone', language: 'language-launch', 'live-demo': 'live-demo',
  explainer: 'explainer-film', tutorial: 'task-tutorial', collage: 'collage-film', cutout: 'cutout-film', unfold: 'unfold', 'device-film': 'device-film',
  lifestyle: 'lifestyle-film', 'verb-film': 'verb-film', 'verb-sting': 'verb-sting', statement: 'statement-film', headline: 'headline-film',
  journey: 'journey-film', walkthrough: 'walkthrough-film', questions: 'question-film', assistant: 'assistant-film', chat: 'chat-launch',
  ...Object.fromEntries(SITES.map((s) => [`site:${s}`, s])),
};

// The calling agent understands the person better than keywords can. It may name the deliverable, and a website's look,
// from these lists; prices, budgets, shapes and inputs are still checked here. Values describe the work, not the skill.
export const deliverables = {
  'launch film': 'launch', 'launch film in one continuous shot': 'unfold', 'launch film on a 3D laptop and phone': 'device-film',
  'launch film as an editorial collage': 'collage', 'launch film in stop-motion cut paper': 'cutout', 'launch film with big headlines': 'headline',
  'launch film with large serif statements': 'statement', 'launch film of a command-line tool': 'terminal', 'short film of verbs on the beat': 'verb-film',
  'teaser of short phrases on the beat': 'verb-sting', 'one journey, a step per shot on 3D devices': 'journey', 'one item followed through the product': 'walkthrough',
  'film of an AI assistant doing one job in depth': 'assistant', 'one request typed and answered': 'chat', 'users questions answered on screen': 'questions',
  'prompts and the outputs they made': 'prompt-reel', 'explainer with a voiceover': 'explainer', 'presenter, avatar or voice over screens': 'presenter-film',
  'tutorial for one task': 'tutorial', 'pausable product demo for a homepage': 'live-demo', 'short scene of one task with a cursor': 'cursor-camera',
  'square loop, one shape morphing': 'morph', 'animated flow diagram': 'diagram', 'screen recording they already have, made into a film': 'recording',
  'voiceover or subtitles for a finished film': 'voice', 'release video from release notes': 'release', 'short looping clip of one change': 'change-clip',
  'new languages announcement': 'language', 'milestone or big number celebration': 'milestone', 'physical product opening into its parts': 'exploded',
  'food or drink ad with drawn ingredients': 'illustrated-ad', 'film that starts in photos of a real place': 'lifestyle', 'reel of a whole product range': 'range',
  'logo animation': 'logo', 'end card for a video': 'end-card', 'App Store preview video': 'store-video', 'app store screenshots': 'store-images',
  'device mockup set, light': 'light-mockups', 'device mockup set, dark and screen-lit': 'dark-mockups', 'one screenshot on a device': 'one-mockup',
  'screenshot with parts pointed out': 'callouts', 'one share image': 'one-image', 'share images for every page': 'share-cards',
  'launch images, carousel and headers': 'campaign', 'how-to carousel': 'how-to', 'investor pitch deck': 'investor', 'sales deck to read alone': 'sales',
  'product deck to present live': 'presenter', 'customer case study slides': 'case-study', website: 'website',
};
export const siteLooks = {
  'bright and open': 'light-blue-saas-site', 'warm and friendly': 'warm-rounded-app-site', 'documentation style': 'quiet-rail-docs-site',
  'airy with thin type': 'flowing-color-saas-site', 'calm white, product large': 'terrain-white-site', 'colorful tiles': 'modular-color-site',
  'color fields, objects rise on scroll': 'color-field-product-site', 'huge headlines on brand color': 'bold-type-product-site', 'loud red startup': 'bold-red-startup-site',
  'editorial magazine': 'editorial-blue-saas-site', 'calm health and care': 'calm-health-app-site', 'big daylight photographs': 'daylight-photo-site',
  'glass panels over product photos': 'photo-glass-product-site', 'shop spiral with price list': 'spiral-catalog-site', 'series of readings on a dial': 'radial-chart-site',
  'window at dusk': 'twilight-window-site', 'flowers through a word': 'botanical-type-site', 'dark, interface rises into place': 'night-shift-saas-site',
  'dark serif, cinematic': 'after-dark-product-site', 'dark, one lit object on black': 'black-stage-product-site', 'dark and engineered': 'dark-technical-product-site',
  'dark luxury with brass and serif': 'black-serif-luxury-site',
};
export const intentFrom = (job, { deliverable: kind, site_look: look } = {}) => {
  const site = look && siteLooks[look];
  if (site && (!kind || kind === 'website')) return `site:${site}`;
  if (kind === 'website') return `site:${siteFor(job)}`;
  return (kind && deliverables[kind]) || intentOf(job);
};
