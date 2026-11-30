// The Corporate Times · share links (Jes, 30 Nov 2026: links shared on LinkedIn all showed the same cropped logo).
// Stories open at corporate-times.com/#a-<id>; LinkedIn, Facebook, X and WhatsApp ignore everything after "#", so
// every story looked like the front page. Each story now also has a real address, corporate-times.com/a/<id>:
//   · link-preview robots get a page with the story's own headline, summary and picture (Open Graph tags);
//   · readers are sent straight on to the story on the site (/#a-<id>).
// Stories come from the site itself (window.CT in the page, and desk stories from /api/live), so new ones work at once.

const SITE = 'https://corporate-times.com';
const BOTS = /linkedinbot|facebookexternalhit|facebot|twitterbot|slackbot|whatsapp|telegrambot|discordbot|skypeuripreview|pinterest|redditbot|googlebot|bingbot|applebot|embedly|iframely|outbrain|vkshare|w3c_validator|mastodon|bluesky|cardyb|metainspector|preview/i;
let cache = { at: 0, data: null };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s; };

async function load() {
  if (cache.data && Date.now() - cache.at < 10 * 60 * 1000) return cache.data;
  const html = await (await fetch(SITE + '/', { headers: { 'user-agent': 'CorporateTimes-share/1.0' } })).text();
  const line = html.split('\n').find((l) => l.startsWith('window.CT='));
  const D = JSON.parse(line.slice('window.CT='.length).replace(/;\s*$/, ''));
  const i = html.indexOf('const ART_RULES = ['), j = html.indexOf('\n', html.indexOf('const ART_VAR = '));
  const art = new Function(`${html.slice(i, j)}\nreturn { ART_RULES, ART_SEC, ART_VAR };`)();
  const logos = new Set(JSON.parse(((html.match(/const LOGOS = new Set\((\[[^\]]*\])\)/) || [])[1] || '[]').replace(/'/g, '"')));
  const issues = Object.fromEntries((D.issues || []).map((x) => [x.key, x]));
  cache = { at: Date.now(), data: { articles: D.articles || [], issues, art, logos } };
  return cache.data;
}

// The picture the site shows for the story; when it has none of its own, the subject's drawing (landscape, so the
// preview is not cropped awkwardly), chosen the way the site chooses it.
function picture(a, { art, logos }) {
  const own = (a.img || []).find((im) => im && im.f && !logos.has(im.f) && im.w >= im.h);
  if (own) return { f: own.f, w: own.w, h: own.h };
  if (a.sec === 'commentary') return { f: `img/art/commentary-${a.issue}.jpg`, w: 1600, h: 900 };
  const text = (a.h || '') + ' ' + (a.d || '');
  const r = art.ART_RULES.find(([re]) => re.test(a.h || '')) || art.ART_RULES.find(([re]) => re.test(text));
  const t = r ? r[1] : (art.ART_SEC[a.sec] || 'general');
  const list = art.ART_VAR[t] || [t + '-1'];
  let h = 0; for (const ch of String(a.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return { f: `img/visuals/${list[h % list.length]}.jpg`, w: 1600, h: 750 };
}

async function desk(id) {
  const r = await fetch(SITE + '/api/live', { headers: { 'user-agent': 'CorporateTimes-share/1.0' } });
  if (!r.ok) return null;
  const j = await r.json();
  const s = (Array.isArray(j.desk) ? j.desk : []).find((x) => x && 'd-' + String(x.id).replace(/[^a-z0-9_]/gi, '') === id);
  if (!s) return null;
  const body = (s.body || []).filter((b) => Array.isArray(b) && b[0] === 'p');
  return { id, h: s.headline, d: s.dek || (body[0] || [])[1] || '', by: s.author || '', date: s.released_at,
    img: s.image && /^https:\/\//.test(s.image.url) ? [{ f: s.image.url, w: s.image.width || 1600, h: s.image.height || 1000 }] : [] };
}

export default async function handler(req, res) {
  const id = String(req.query.id || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 160);
  const target = id ? `${SITE}/#a-${id}` : SITE + '/';
  const ua = String(req.headers['user-agent'] || '');
  if (!BOTS.test(ua)) { res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300'); res.setHeader('Vary', 'User-Agent'); return res.redirect(302, target); }

  let a = null, data = null;
  try {
    data = await load();
    a = data.articles.find((x) => x.id === id) || null;
    if (!a && id.startsWith('d-')) a = await desk(id);
  } catch (e) { console.error('share', String(e)); }

  const title = a ? (a.sec === 'commentary' ? `Corporate Commentary: ${a.h}` : a.h) : 'The Corporate Times';
  const first = a ? ((a.body || []).find((b) => b[0] === 'p') || [])[1] : '';
  const desc = clip(a ? (a.d || first || '') : 'Malta’s Corporate & Business Journal. Business · Finance · Law · People.', 220);
  const iss = a && data ? data.issues[a.issue] : null;
  const pic = a && data ? picture(a, data) : null;
  const img = pic ? (/^https:\/\//.test(pic.f) ? pic.f : `${SITE}/${pic.f}`) : `${SITE}/img/og-card.jpg`;
  const url = a ? `${SITE}/a/${id}` : SITE + '/';
  const when = a ? (a.date || iss?.iso || '') : '';

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400');
  res.setHeader('Vary', 'User-Agent');
  res.status(200).send(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${esc(title)} · The Corporate Times</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:site_name" content="The Corporate Times">
<meta property="og:type" content="${a ? 'article' : 'website'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(img)}">
${pic ? `<meta property="og:image:width" content="${pic.w}"><meta property="og:image:height" content="${pic.h}">` : '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'}
<meta property="og:image:alt" content="${esc(title)}">
${when ? `<meta property="article:published_time" content="${esc(when)}">` : ''}${a && a.by ? `<meta name="author" content="${esc(a.by)}">` : ''}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(img)}">
</head><body><h1>${esc(title)}</h1><p>${esc(desc)}</p><p><a href="${esc(target)}">Read it on The Corporate Times</a></p></body></html>`);
}
