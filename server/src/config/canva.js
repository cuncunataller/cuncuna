// Canva public links → data to show them as a book on the landing.
// Canva only exposes (without login) its viewer for embedding and the first page as a thumbnail,
// (its thumbnail is blocked for other sites), so the book gets its own cover on the landing
// and, once opened, the design is shown in Canva's viewer.

const DESIGN_RE = /canva\.com\/design\/([A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)/;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36';

const isCanva = (url = '') => /(^|\.)canva\.(com|link)\//i.test(url.replace(/^https?:\/\//, ''));

async function withTimeout(promise, ms = 7000) {
  let t;
  const timeout = new Promise((_, reject) => {
    t = setTimeout(() => reject(new Error('timeout')), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(t);
  }
}

/**
 * Returns { url, ratio, thumbnail } for a Canva design link (view, edit share link or canva.link),
 * or null if it isn't a Canva design or Canva doesn't answer.
 */
async function canvaEmbedInfo(link) {
  if (!isCanva(link)) return null;
  try {
    let finalUrl = link;
    if (/canva\.link\//i.test(link)) {
      const res = await withTimeout(fetch(link, { redirect: 'follow', headers: { 'User-Agent': UA } }));
      finalUrl = res.url;
    }
    const m = finalUrl.match(DESIGN_RE);
    if (!m) return null;
    const viewUrl = `https://www.canva.com/design/${m[1]}/${m[2]}/view`;
    const oembed = await withTimeout(
      fetch(`https://www.canva.com/_oembed?url=${encodeURIComponent(viewUrl)}`, { headers: { 'User-Agent': UA } })
    );
    if (!oembed.ok) return { url: `${viewUrl}?embed`, ratio: null, thumbnail: null };
    const data = await oembed.json();
    const w = Number((data.html || '').match(/width="(\d+)"/)?.[1]) || Number(data.thumbnail_width) || null;
    const h = Number((data.html || '').match(/height="(\d+)"/)?.[1]) || Number(data.thumbnail_height) || null;
    return { url: `${viewUrl}?embed`, ratio: w && h ? w / h : null, thumbnail: null };
  } catch {
    return null;
  }
}

module.exports = { canvaEmbedInfo, isCanva };
