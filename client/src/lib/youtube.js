/** Extracts the 11-char YouTube id from watch / youtu.be / shorts / embed / live URLs. */
export function youTubeId(url = '') {
  const m = String(url).match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

/** Thumbnail served by YouTube (no upload needed). */
export const youTubeThumb = (id, quality = 'hqdefault') => (id ? `https://i.ytimg.com/vi/${id}/${quality}.jpg` : '');

/** Privacy-friendly embed (no cookies until play). */
export const youTubeEmbed = (id, { autoplay = false } = {}) =>
  `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1${autoplay ? '&autoplay=1' : ''}`;
