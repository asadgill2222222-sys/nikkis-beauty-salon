import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { dependency } from './dependencies.mjs';
import { inspectContrast } from './contrast-render.mjs';
const { chromium } = (await dependency('playwright-core')).default;
import { pages, serve, mobile, executablePath, root, realHero } from './server.mjs';

const widths = [360,390,430];
const files = [...pages,'404.html'];
const robots = await readFile(path.join(root,'robots.txt'), 'utf8');
const home = await readFile(path.join(root, 'index.html'), 'utf8');
const site = new URL(home.match(/<link rel="canonical" href="([^"]+)"/)[1]).origin;
const sitemap = await readFile(path.join(root,'sitemap.xml'), 'utf8');
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
if (!/^https?:/.test(site) || !/^User-agent: \*$/m.test(robots) || !/^Allow: \/$/m.test(robots) || /^Disallow:/im.test(robots) ||
    robots.match(/^Sitemap: (\S+)$/m)?.[1] !== site + '/sitemap.xml' || locations.length !== pages.length ||
    pages.some(file => !locations.includes(site + '/' + (file === 'index.html' ? '' : file)))) {
  throw Error('Inconsistent site origin or sitemap routes');
}
const descriptions = new Set();
const issues = [];
let browser;

// Scan source as well as decoded copy. Keep URL checks separate from wording checks.
const common = /\b(?:AED|per day|daily rate|monthly rate|same[ -]day|24\/7|licen[cs]ed?|permit|certified|accredited|guarantee|warranty|award|No\.\s*1|best in|leading|our work|\x76esage)\b/i;
const salon = /\b(?:bridal|keratin|lash(?:es)?|waxing|threading|massage|home service|certified|AED)\b/i;
const count = /\b(?:\d[\d,.]*\+?\s*(?:Google\s+)?reviews|reviews\s*[:(]?\s*\d[\d,.]*|reviewCount|ratingCount)\b/i;
const hours = /\b(?:openingHours(?:Specification)?|opening hours|24 hours|\d{1,2}\s*[ap]\.?m\.?|\d{1,2}:\d{2}|(?:open|hours?)\s*(?:from\s*)?\d{1,2}\s*(?:to|[-–])\s*\d{1,2})\b/i;
const rating = /(?:\b(?:aggregateRating|ratingValue|rated|rating|stars?)\b|[★☆]|\b[0-5][.,]\d+\b|\b[0-5]\s*\/\s*5\b)/i;
function inspectCopy(file, source, html = false) {
  const copy = source.normalize('NFKC').replace(/\s+/g,' ').replaceAll('04 432 4084','').replaceAll('058 115 6106','');
  for (const rule of [common, salon, count, /\p{Script=Arabic}/u]) {
    const match = copy.match(rule);
    if (match) issues.push(file + ' contains restricted wording (' + match[0] + ')');
  }
  // Dimensions and SVG coordinates in markup are not calendar years.
  if (!html && /\b\d{4}\b/.test(copy)) issues.push(file + ' contains a year');
  if (!html && (hours.test(copy) || /\b\d{1,2}\s*(?:to|[-–])\s*\d{1,2}\b/i.test(copy))) issues.push(file + ' contains opening hours');
}

const referenced = new Set();
for (const file of [...files, 'site.css', 'site.js']) {
  const source = await readFile(path.join(root, file), 'utf8');
  const html = file.endsWith('.html');
  for (const [destination] of source.matchAll(/(?:tel:|https?:\/\/(?:www\.)?(?:wa\.me|instagram\.com|facebook\.com)\/)[^\s"'<>?)]*/gi)) {
    if (!['tel:+97144324084', 'https://wa.me/971581156106', 'https://www.instagram.com/nikkis.salon/',
      'https://www.facebook.com/nikkis.salon'].includes(destination)) issues.push(file + ' has an unexpected contact destination');
  }
  const text = html
    ? source.replace(/\s(?:href|src|srcset|imagesrcset)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    : source.replace(/url\([^)]*\)|https?:\/\/[^\s"']+/gi, '');
  inspectCopy(file, text, html);
  if (!html && /\b(?:4\.5|ratingValue|aggregateRating)\b|[★☆]/i.test(text)) issues.push(file + ' contains a rating');
  for (const [,name] of source.matchAll(/\bimages\/([\w.-]+\.(?:webp|jpe?g|png|avif|svg))\b/gi)) referenced.add(name);
}
const assets = await readdir(path.join(root, 'images'));
for (const file of referenced) if (!assets.includes(file)) issues.push('Missing image ' + file);
for (const file of assets) if (!referenced.has(file)) issues.push('Unreferenced image ' + file);
if ((await stat(path.join(root, 'images/whatsapp-preview.jpg'))).size >= 300000) issues.push('Preview is too large');

// Include collapsed answers, the menu, metadata, image descriptions and structured data.
function pageCopy() {
  const text = [document.title, document.body.innerText.replace('4.5 on Google','')];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement.closest('.closing p') && node.data === '4.5 on Google') continue;
    text.push(node.data);
  }
  for (const el of document.querySelectorAll('*')) {
    for (const attr of el.attributes) {
      if (/^(?:alt|data-(?:wide-)?alt|title|aria-.*)$/i.test(attr.name)) text.push(attr.value);
    }
    if (el.matches('meta[content]') && !/^og:image:(?:width|height)$/.test(el.getAttribute('property')) &&
        !/^https?:\/\//i.test(el.content)) text.push(el.content);
    if (el.matches('head script')) text.push(el.textContent);
  }
  return text.join('\n').replace(/https?:\/\/[^\s"']+/gi, '');
}

function inspectLayout() {
  const errors = [];
  const scope = document.querySelector('dialog[open]') || document.body;
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth ||
      scope.scrollWidth > scope.clientWidth) errors.push('Horizontal overflow');
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    if (!node.textContent.trim() || node.parentElement.closest('script,style,svg')) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    if (range.getBoundingClientRect().height && node.parentElement.checkVisibility() &&
        parseFloat(getComputedStyle(node.parentElement).fontSize) < 16) {
      errors.push('Small text: ' + node.textContent.trim());
    }
  }
  for (const el of scope.querySelectorAll('a,button,summary,input,select,textarea')) {
    if (!el.checkVisibility({visibilityProperty:true})) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 44 || rect.height < 44) errors.push('Small target: ' + el.outerHTML.slice(0,120));
  }
  const footer = document.querySelector('footer');
  for (const summary of footer.querySelectorAll('summary')) {
    if (summary.getBoundingClientRect().height < 56) errors.push('Small footer summary');
  }
  for (const link of footer.querySelectorAll('a')) {
    if (link.checkVisibility() && (link.scrollWidth>link.offsetWidth+1 || link.getBoundingClientRect().right>innerWidth || link.offsetHeight>55)) errors.push('Wrapped or clipped footer link');
    if (getComputedStyle(link).textDecorationLine.includes('underline')) errors.push('Footer underline at rest');
  }
  if (footer.querySelector('.big').scrollWidth > footer.querySelector('.big').clientWidth + 1) errors.push('Wordmark overflow');
  return errors;
}

async function inspectReferences({servicePage,site,pages}) {
  const errors = [];
  const urls = new Set();
  const missing = location.pathname === '/404.html';
  const canonical = site + (location.pathname === '/index.html' ? '/' : location.pathname);
  const links = document.querySelectorAll('link[rel=canonical]');
  if (links.length !== 1 || links[0]?.getAttribute('href') !== canonical) errors.push('Invalid canonical URL');
  if (missing !== !!document.querySelector('meta[name=robots][content*=noindex]')) errors.push('Invalid indexing directive');
  if (missing && !document.querySelector('.hero a[href="/"]')) errors.push('Missing return link');
  const preview = site + '/images/whatsapp-preview.jpg';
  function meta(key, expected) {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    const tags = document.querySelectorAll('meta[' + attr + '="' + key + '"]');
    const value = tags[0]?.content;
    if (tags.length !== 1 || !value?.trim() || (expected !== undefined && value !== expected)) errors.push('Invalid ' + key);
    return value;
  }
  const description = meta('description');
  meta('theme-color', getComputedStyle(document.documentElement).getPropertyValue('--ivory').trim());
  meta('og:type', 'website');
  meta('og:site_name', 'Nikkis Beauty Salon');
  meta('og:url', canonical);
  meta('og:image:width', '1200');
  meta('og:image:height', '630');
  meta('twitter:image:alt', meta('og:image:alt'));
  meta('twitter:card', 'summary_large_image');
  for (const name of ['og:', 'twitter:']) {
    meta(name + 'title', document.title);
    meta(name + 'description', description);
    meta(name + 'image', preview);
  }

  const tel = 'tel:+97144324084';
  const pin = 'https://www.google.com/maps/search/?api=1&query=Nikkis%20Beauty%20Salon%20Zen%201%20Discovery%20Gardens%20Dubai';
  const account = 'https://www.instagram.com/nikkis.salon/';
  const facebook = 'https://www.facebook.com/nikkis.salon';
  const route = location.pathname.slice(1).replace(/\.html$/, '') || 'index';
  const actions = {
    404:'book a visit',index:'book a visit',services:'ask about your services','your-visit':'plan my visit',
    'style-inspiration':'ask about a look from Style inspiration',
    about:'know more about your salon',faq:'ask a question about booking',contact:'contact you about an appointment'
  };
  const request = servicePage ? 'book ' + document.querySelector('h1').textContent.trim() : actions[route];
  const message = "Hello Nikkis Beauty Salon, I'd like to " + request + '.';
  const address = "https://wa.me/971581156106?text=" + encodeURIComponent(message).replaceAll("'",'%27');
  for(const a of document.querySelectorAll('a[href*="wa.me"]')) {
    if(a.href!==address || new URL(a.href).searchParams.get('text')!==message) errors.push('WhatsApp number or message on '+route);
  }
  if(document.querySelector('[lang="ar"],[dir="rtl"]') || /[\u0600-\u06ff]/.test(document.documentElement.outerHTML)) errors.push('Expected English only');
  function checkReference(value, base, isLink = false) {
    let url;
    try {
      url = new URL(value, base);
    } catch {
      errors.push('Invalid URL ' + value);
      return;
    }
    if (isLink && url.origin !== location.origin && ![tel,pin,account,facebook,address].includes(url.href)) errors.push('Unverified link '+value);
    if (url.protocol === 'tel:' && url.href !== tel) errors.push('Incorrect landline ' + value);
    if (url.hostname === 'wa.me' && url.href !== address) errors.push('Incorrect WhatsApp ' + value);
    if (url.hostname.endsWith('instagram.com') && url.href !== account) errors.push('Incorrect Instagram ' + value);
    if (url.hostname.endsWith('facebook.com') && url.href !== facebook) errors.push('Incorrect Facebook ' + value);
    if (url.origin === site) url = new URL(url.pathname + url.search + url.hash, location.origin);
    if (url.origin === location.origin) urls.add(url.href);
    else if (!isLink && !['data:', 'blob:'].includes(url.protocol)) errors.push('Remote asset ' + value);
  }
  for (const el of document.querySelectorAll('[src],[href],[srcset],[imagesrcset],meta[property="og:image"],meta[property="og:url"],meta[name="twitter:image"]')) {
    for (const key of ['src','href','srcset','imagesrcset','content']) {
      const value = el.getAttribute(key);
      if (!value) continue;
      const items = key.endsWith('srcset') ? value.split(',').map(item => item.trim().split(/\s+/)[0]) : [value];
      for (const item of items) {
        if (missing && !/^(?:\/|#|https:\/\/|tel:)/.test(item)) errors.push('Relative 404 URL ' + item);
        checkReference(item, document.baseURI, el.tagName === 'A');
      }
    }
  }
  const visitedSheets = new Set();
  function inspectSheet(sheet) {
    if (visitedSheets.has(sheet)) return;
    visitedSheets.add(sheet);
    const base = sheet.href || document.baseURI;
    for (const rule of sheet.cssRules) {
      for (const match of rule.cssText.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/gi)) checkReference(match[1], base);
      if (rule.styleSheet) inspectSheet(rule.styleSheet);
    }
  }
  for (const sheet of document.styleSheets) inspectSheet(sheet);
  if (!missing) for(const el of document.querySelectorAll('.hero-copy,.hero-copy *:not(svg,path),header,header a,header button.toggle')){
    const style=getComputedStyle(el);
    if(style.backgroundColor!=='rgba(0, 0, 0, 0)' || style.backgroundImage!=='none' || style.boxShadow!=='none' || style.borderStyle!=='none') errors.push('Box behind '+el.tagName);
  }
  const floating = document.querySelector('a.float[hidden][inert]');
  if (!floating || floating.tagName!=='A' || document.querySelectorAll('.float').length!==1 || floating.getAttribute('href')!==address ||
      floating.getAttribute('aria-label')!=='Chat with Nikkis Beauty Salon on WhatsApp' ||
      !floating.querySelector('svg path') || floating.querySelector('button') ||
      floating.href !== document.querySelector('.closing .primary')?.href) errors.push('Floating WhatsApp anchor');
  for (const [network,socialURL] of [['Instagram',account],['Facebook',facebook]]) {
    const handles = [...document.querySelectorAll('a[href]')].filter(a => a.href === socialURL);
    if(handles.length!==(route==='contact'?3:2) ||
       handles.some(a=>a.textContent!==network || (!a.closest('footer') && !(route==='contact' && a.closest('.contact')))))
      errors.push('Unexpected '+network+' link');
  }
  const numbers=[...document.querySelectorAll('a[href^="tel:"]')];
  if (numbers.length<2 || numbers.some(a=>a.href!==tel || !a.innerText.includes('04 432 4084'))) errors.push('Landline');
  if (route==='contact' && !document.querySelector('.contact address')?.innerText.includes('Street 1 D591, Zen 1, Building 3, Shop 6, Discovery Gardens, Dubai')) errors.push('Full address');
  if (['index','services'].includes(route)) {
    const links=[...document.querySelectorAll('.services a.service-link')];
    if (links.length!==6 || links.some(a=>!a.pathname.startsWith('/services/') || !a.querySelector('picture img')?.checkVisibility()))
      errors.push('Service list');
  }
  if(!document.querySelector('.closing .call') || document.querySelector('.closing .call').href!==tel ||
      !document.querySelector('.closing').innerText.includes('Opening times are confirmed on WhatsApp.')) errors.push('Missing booking information');
  if(!document.querySelector('footer .footbar a[href="tel:+97144324084"]') || document.querySelector('form')) errors.push('Footer number or form');
  const preloads = [...document.querySelectorAll('link[rel=preload][as=image]')];
  const sources = [...document.querySelectorAll('.hero source, .hero img')];
  if (preloads.length !== sources.length || preloads.filter(link => matchMedia(link.media || 'all').matches).length !== (missing ? 0 : 1)) {
    errors.push('Incorrect number of hero preloads');
  }
  for (const source of sources) {
    if (!preloads.some(link => link.type === 'image/webp' && link.fetchPriority === 'high' && link.imageSrcset === source.srcset &&
        link.imageSizes === source.sizes && (!source.media || link.media === source.media))) errors.push('Mismatched hero preload');
  }
  const fonts = [...document.querySelectorAll('link[rel=preload][as=font][type="font/woff2"][crossorigin]')];
  if (fonts.length !== 2 || !['body','display'].every(face =>
    fonts.some(link => link.href === location.origin + '/fonts/' + face + '.woff2'))) errors.push('Incorrect font preloads');
  const faces = [...document.fonts].filter(face => ['Philosopher','Kulim Park'].includes(face.family));
  if (faces.length !== 2 || faces.some(face => face.status !== 'loaded' || face.display !== 'swap')) errors.push('Font loading');
  if (document.styleSheets.length !== 1 || !document.querySelector('link[rel=stylesheet][href$="site.css"]') ||
      !document.querySelector('script[defer][src$="site.js"]') || document.querySelector('script[src]:not([defer])')) {
    errors.push('Unexpected CSS or script loading');
  }
  if (document.querySelector('.hero :is(button,.primary,a[href^="tel:"],a[href^="https:"])')) errors.push('Unexpected hero action');
  if (document.querySelectorAll('.hero h1').length!==1 || document.querySelectorAll('.hero p').length!==1) errors.push('Hero structure');
  if (!document.querySelector('button.toggle[aria-controls="menu"][aria-expanded="false"][aria-label="Open menu"]') || !document.querySelector('dialog#menu')) errors.push('Menu contract');
  if (route==='your-visit' && document.querySelectorAll('.step').length!==8) errors.push('Booking sequence');
  if (route==='faq' && document.querySelectorAll('main details').length!==9) errors.push('Missing questions');
  const mark = '4.5 on Google';
  const ratings = [...document.querySelectorAll('.closing p')].filter(p => p.textContent === mark && !p.children.length);
  if (ratings.length !== 1 || !ratings[0]?.checkVisibility() ||
      document.body.textContent.split(mark).length!==2 || /\d+\.\d+|[★☆]/.test(document.body.textContent.replace(mark,''))) errors.push('Unexpected rating');
  const primary = document.querySelector('.closing a.primary');
  if(!primary || primary.href!==address || !primary.textContent.includes('WhatsApp')) errors.push('Missing primary chat');
  const mapLinks = [...document.querySelectorAll('.closing a')].filter(link => link.hostname === 'www.google.com');
  if (!primary || !['Open in Google Maps','Read our reviews on Google'].every(label => mapLinks.some(link => link.textContent === label))) errors.push('Missing contact details');

  if(!document.querySelector('footer .big[aria-hidden="true"]')) errors.push('Missing decorative wordmark');
  const menuRoutes = [...document.querySelectorAll('#menu nav a')].map(a=>a.pathname);
  const order = pages.map(file => missing && file === 'index.html' ? '/' : '/' + file);
  if(menuRoutes.join()!==order.join()) errors.push('Menu routes');
  for(const image of document.images){
    const hero=!!image.closest('.hero');
    if(!image.closest('picture') || !image.srcset || !image.sizes || /\bauto\b/.test(image.sizes) || !image.alt || !image.src.endsWith('.webp') ||
       !image.srcset.split(',').every(src => /\.webp\s+\d+w$/.test(src.trim())) ||
       !(+image.getAttribute('width') > 0 && +image.getAttribute('height') > 0)) errors.push('Incomplete image metadata');
    if(hero ? image.loading==='lazy'||image.fetchPriority!=='high' : image.loading!=='lazy'||image.decoding!=='async') errors.push('Image loading');
  }
  for (const source of document.querySelectorAll('img[srcset],source[srcset]')) {
    for (const candidate of source.srcset.split(',')) {
      const [url, descriptor] = candidate.trim().split(/\s+/);
      if (url.match(/-(\d+)\.webp$/)?.[1] + 'w' !== descriptor) errors.push('Incorrect width descriptor ' + candidate);
    }
  }
  for(const el of document.querySelectorAll('.step picture')) {
    const r=el.getBoundingClientRect();
    if(el.closest('.step').querySelector('.caption').getBoundingClientRect().top < r.bottom-1) errors.push('Portrait must precede step copy');
    if(Math.abs(r.width/r.height-.8)>.015) errors.push('Step image aspect ratio');
  }
  if (servicePage) {
    for (const selector of ['.story','.included','.journey','.finishing','.audience','.faq-section','.enquiry','.closing']) {
      if (!document.querySelector(selector)) errors.push('Missing ' + selector);
    }
    if (document.querySelectorAll('.step').length !== 3 || document.querySelectorAll('.faq-section details').length !== 5 || document.querySelectorAll('.included li').length !== 3 || document.querySelectorAll('.reel li').length!==3) errors.push('Incomplete service sections');
    if (![...document.querySelectorAll('h2')].some(h => h.textContent === 'Who it’s for')) errors.push('Missing audience');
    const action = document.querySelector('.enquiry a');
    if (action?.href!==address || !action.textContent.includes('WhatsApp')) errors.push('Service booking action');
  }
  await Promise.all([...urls].map(async href => {
    const url = new URL(href);
    try {
      if (/\.(?:webp|jpg)$/.test(url.pathname)) {
        const image = new Image();
        image.src = href;
        await image.decode();
        const width = Number(url.pathname.match(/-(\d+)\.webp$/)?.[1]);
        if (width && image.naturalWidth !== width) errors.push('Wrong WebP dimensions ' + href);
        if (url.pathname.endsWith('.jpg') && (image.naturalWidth !== 1200 || image.naturalHeight !== 630)) errors.push('Preview size');
        return;
      }
      const response = await fetch(url, {method:url.hash ? 'GET' : 'HEAD'});
      if (!response.ok) {
        errors.push('Missing ' + href);
      } else if (url.hash) {
        const html = new DOMParser().parseFromString(await response.text(), 'text/html');
        if (!html.getElementById(decodeURIComponent(url.hash.slice(1)))) errors.push('Missing fragment ' + href);
      }
    } catch (error) {
      errors.push('Cannot check ' + href + ' (' + error.message + ')');
    }
  }));
  return errors;
}

async function inspectDetails(page, report, servicePage) {
  const details = await page.locator('details').all();
  if (servicePage && !details.length) report('Missing service FAQs');
  for (const item of details) {
    const summary = item.locator(':scope > summary');
    const name = await summary.textContent();
    const wasOpen = await item.evaluate(el => el.open);
    await summary.focus();
    await page.keyboard.press('Enter');
    if (await item.evaluate(el => el.open) === wasOpen) report('Enter failed on ' + name);
    await page.keyboard.press('Space');
    if (await item.evaluate(el => el.open) !== wasOpen) report('Space failed on ' + name);
  }
}

async function inspectDelayedMenu(browser, origin) {
  const page = await browser.newPage(mobile(390));
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  try {
    await page.route('**/site.js', async route => {
      await pending;
      await route.continue();
    });
    await page.goto(origin + '/services/hair-care.html', {waitUntil:'commit'});
    const word = page.locator('header .word');
    await word.waitFor({state:'visible'});
    await page.evaluate(() => document.fonts.ready);
    const before = await word.boundingBox();
    release();
    await page.locator('button.toggle').waitFor({state:'visible'});
    const after = await word.boundingBox();
    if (before.x !== after.x || before.y !== after.y) issues.push('Wordmark moved as the menu loaded');
  } finally {
    release();
    await page.close();
  }
}

const {server, origin} = await serve();
try {
  for (const [route,file,code] of [['/', 'index.html', 200], ['/missing/nested/page/', '404.html', 404]]) {
    const response = await fetch(origin + route);
    if (response.status !== code || await response.text() !== await readFile(path.join(root,file), 'utf8')) {
      issues.push('Wrong response for ' + route);
    }
  }
  browser = await chromium.launch({executablePath,args:['--no-sandbox']});
  await inspectDelayedMenu(browser, origin);
  for (const file of files) {
    const route = '/' + file;
    const servicePage = file.startsWith('services/');
    for (const width of widths) {
      const page = await browser.newPage(mobile(width));
      const report = message => issues.push(route + ' ' + width + ': ' + message);
      page.on('pageerror', error => report(error.message));
      page.on('console', msg => { if (msg.type() === 'error') report(msg.text()); });
      page.on('requestfailed', request => report('Failed request ' + request.url() + ' ' + request.failure()?.errorText));
      page.on('response', response => { if (response.status() >= 400) report(response.status() + ' ' + response.url()); });
      page.on('request', request => { if (new URL(request.url()).origin !== origin) report('Remote request ' + request.url()); });
      await page.goto(origin + route);
      await page.evaluate(() => document.fonts.ready);
      if (file !== '404.html') await realHero(page);
      const copy = await page.evaluate(pageCopy);
      inspectCopy(file, copy);
      if (rating.test(copy)) report('Rating outside the closing paragraph');
      (await page.evaluate(inspectLayout)).forEach(report);
      (await page.evaluate(inspectReferences, {servicePage,site,pages})).forEach(report);
      if (width === widths[0]) {
        const description = await page.locator('meta[name=description]').getAttribute('content');
        if (descriptions.has(description)) report('Duplicate meta description');
        descriptions.add(description);
      }
      (await page.evaluate(inspectContrast)).forEach(report);
      {
        for(const disclosure of await page.locator('details').all()) {
          const original = await disclosure.evaluate(el=>{const open=el.open;el.open=true;return open;});
          (await page.evaluate(inspectLayout)).forEach(report);
          (await page.evaluate(inspectContrast)).forEach(report);
          await disclosure.evaluate((el,open)=>el.open=open, original);
        }
      }
      const floating = page.locator('.float');
      if (await floating.isVisible() || !await floating.evaluate(el => el.inert)) report('Floating link active at the hero');
      if (file==='index.html') {
        await page.locator('.hero a[href="#story"]').click();
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        if (!(await floating.isVisible()) || !await page.locator('header.past-hero').count()) report('Story link left hero in view');
      }
      await page.evaluate(() => scrollTo(0, document.querySelector('.hero').offsetHeight - 18));
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      if (await floating.isVisible() || !await floating.evaluate(el => el.inert)) report('Link active before hero fully out');
      await page.evaluate(() => scrollTo(0, document.querySelector('.hero').offsetHeight + 10));
      await floating.waitFor({state:'visible'});
      (await page.evaluate(inspectContrast)).forEach(report);
      if (await floating.evaluate(el => el.inert || el.tagName!=='A' || el.offsetWidth < 44 || el.offsetHeight < 44 || !document.querySelector('header.past-hero') || !el.href.startsWith('https://wa.me/971581156106?text=') || el.href!==document.querySelector('.closing .primary').href || el.getBoundingClientRect().bottom>innerHeight-12 || el.getBoundingClientRect().right>innerWidth-12)) report('Invalid floating link or header after hero');
      if (width===390) {
        await page.emulateMedia({reducedMotion:'reduce'});
        if (file==='index.html') {
          const choices=await page.locator('a.service-link').all();
          for(const entry of choices) {
            await entry.focus();
            if(!await entry.evaluate(el=>el.matches(':focus') && el.querySelector('picture') && el.pathname.startsWith('/services/'))) report('Service selection');
          }
        }
        if (file==='style-inspiration.html') {
          const zoom=page.getByRole('button',{name:'Enlarge image 1'});
          await zoom.click();
          (await page.evaluate(inspectLayout)).forEach(report);
          (await page.evaluate(inspectContrast)).forEach(report);
          await page.keyboard.press('ArrowRight');
          if (await page.locator('#album picture').getAttribute('data-image')!=='nailart-detail') report('Album arrow');
          await page.getByRole('button',{name:'Previous image'}).click();
          if (await page.locator('#album picture').getAttribute('data-image')!=='gallery-2') report('Album button');
          await page.keyboard.press('Escape');
          await page.waitForFunction(()=>document.querySelectorAll('.gallery picture').length===3 && document.activeElement===document.querySelector('.zoom'));
        }
      }
      if (servicePage && width===390) {
        await page.getByRole('button',{name:'Next detail'}).click();
        await page.waitForFunction(()=>document.querySelector('.reel').scrollLeft>100);
        await page.getByRole('button',{name:'Previous detail'}).click();
        await page.waitForFunction(()=>document.querySelector('.reel').scrollLeft<2);
      }
      await page.evaluate(()=>scrollTo(0,0));
      await floating.waitFor({state:'hidden'});
      if (!await floating.evaluate(el=>el.inert)) report('Floating link not inert on return');
      await page.locator('.closing .primary').evaluate(el => el.scrollIntoView({block:document.body.classList.contains('missing') ? 'start' : 'center',behavior:'instant'}));
      await floating.waitFor({state:'visible'});
      await inspectDetails(page, report, servicePage);
      await page.evaluate(()=>scrollTo(0,0));
      await floating.waitFor({state:'hidden'});
      const toggle = page.getByRole('button',{name:'Open menu'});
      await toggle.click();
      if (!await page.getByRole('dialog').isVisible() || await toggle.getAttribute('aria-expanded') !== 'true') report('Menu failed to open');
      // Measure links at rest. Fractional transforms round the edges independently.
      await page.locator('#menu').evaluate(async menu => {
        await Promise.all(menu.getAnimations().map(animation => animation.finished));
      });
      (await page.evaluate(inspectLayout)).forEach(report);
      (await page.evaluate(inspectContrast)).forEach(report);
      const menuItems=page.locator('#menu a,#menu button');
      await menuItems.last().focus();
      await page.keyboard.press('Tab');
      if(!await menuItems.first().evaluate(el=>el===document.activeElement)) report('Tab escaped menu');
      await page.keyboard.press('Shift+Tab');
      if(!await menuItems.last().evaluate(el=>el===document.activeElement)) report('Shift+Tab escaped menu');
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('dialog[open]') && document.activeElement === document.querySelector('.toggle'));
      if ((await toggle.getAttribute('aria-expanded')) !== 'false') report('Menu state after Escape');
      await page.close();
    }
    for(const width of [768,1280]) {
      const page = await browser.newPage({viewport:{width,height:900}});
      await page.goto(origin + route);
      await page.evaluate(()=>document.fonts.ready);
      const errors = await page.evaluate(()=>{
        const failures=[];
        if (document.documentElement.scrollWidth>innerWidth) failures.push('Overflow');
        const visible = document.querySelector('footer .columns');
        if (document.querySelector('footer .big').scrollWidth>document.querySelector('footer .big').clientWidth+1) failures.push('Desktop wordmark width');
        if (visible.querySelectorAll(':scope > div').length!==3 || !visible.offsetHeight || document.querySelector('footer .compact').offsetHeight) failures.push('Desktop footer');
        for(const p of visible.querySelectorAll('p')) {
          const style=getComputedStyle(p);
          if(style.textTransform!=='uppercase' || style.letterSpacing!=='normal' || parseFloat(style.fontSize)<16) failures.push('Footer column headings');
        }
        for(const a of visible.querySelectorAll('a')) if(a.offsetHeight<44 || a.offsetWidth<44 || a.getBoundingClientRect().right>innerWidth+1 || getComputedStyle(a).textDecorationLine!=='none' || a.scrollWidth>a.offsetWidth+1) failures.push('Footer links');
        for(const [i,step] of [...document.querySelectorAll('.step')].entries()) {
          const img = step.querySelector('picture').getBoundingClientRect();
          const label = step.querySelector('.caption').getBoundingClientRect();
          if (Math.abs(img.width/img.height-.8)>.015 || (img.left<label.left)!==(i%2===0)) failures.push('Step layout');
        }
        return failures;
      });
      if(file==='index.html' || file==='services.html') {
        const entries=await page.locator('.service-link').all();
        if(entries.length!==6) errors.push('Service count');
        for(const entry of entries) {
          await entry.focus();
          if (!await entry.evaluate(el=>el.matches(':focus') && el.querySelector('picture')?.checkVisibility() && el.pathname.startsWith('/services/'))) errors.push('Service focus');
        }
      }
      issues.push(...errors.map(e=>route+' '+width+': '+e));
      await page.close();
    }
    if (servicePage) {
      const page = await browser.newPage({...mobile(390), javaScriptEnabled:false});
      await page.goto(origin + route);
      await inspectDetails(page, message => issues.push(route + ' without JavaScript: ' + message), true);
      await page.close();
    }
    console.log(route, widths.join('/'));
  }
} finally {
  await browser?.close();
  server.close();
}
console.log(issues.length ? issues.join('\n') : 'ALL OK at 360/390/430 on all ' + files.length + ' pages including 404. Checked metadata, copy, links, images, layout, contrast, menu, keyboard access, footer and salon contacts.');
process.exitCode = issues.length ? 1 : 0;
