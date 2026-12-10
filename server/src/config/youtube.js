/** Extracts the 11-char YouTube video id from watch / youtu.be / shorts / embed / live URLs. */
function youTubeId(url = '') {
  const m = String(url).match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

module.exports = { youTubeId };
