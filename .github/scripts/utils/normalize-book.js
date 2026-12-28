function dateOf(value) {
  if (!value || value === 'not set' || value === '—') return undefined;
  const day = value.replaceAll('/', '-');
  if (!/^\d{4}-\d\d-\d\d$/.test(day) && !/^[A-Za-z]+ \d{1,2}, \d{4}$/.test(day)) {
    throw new Error('Unexpected reading date');
  }
  const iso = new Date(/^\d/.test(day) ? day + 'T12:00:00Z' : day + ' 12:00:00 UTC').toISOString();
  if (/^\d/.test(day) && !iso.startsWith(day)) throw new Error('Invalid calendar date');
  return iso;
}

function normalize(row, old = {}) {
  const { id, review, shelf } = row;
  const url = 'https://www.goodreads.com/';
  const link = row.link || (review ? url + 'review/show/' + review : old.link || url + 'book/show/' + id);
  const cover = row.cover?.replace(/^\/\//, 'https://').replace(/\._S[XY]\d+_\./, '.') || old.cover;
  return {
    author: row.author.trim(), title: row.title.trim(),
    description: row.description ?? old.description,
    rating: row.rating == null ? old.rating ?? 0 : Number(row.rating),
    user_read_at: shelf === 'read' ? dateOf(row.date) || old.user_read_at : undefined,
    user_review: row.user_review ?? old.user_review ?? '',
    link, cover,
    num_pages: row.pages ? Number(row.pages) : old.num_pages,
    shelves: [shelf, ...(old.shelves || []).filter(tag => !['read', 'currently-reading'].includes(tag))],
  };
}

module.exports = { normalize };
