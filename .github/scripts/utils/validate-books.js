const { normalize } = require('./normalize-book');
const { shelves } = require('../providers/goodreads');

function identity(book) {
  return book.link.match(/\/book\/show\/(\d+)/)?.[1] ||
    book.cover?.match(/\/(\d+)[lms]?\.(?:_|jpg|png|webp)/)?.[1];
}

function validate(book) {
  if (!book.title || !book.author || !shelves.includes(book.shelves[0]) ||
      !Number.isFinite(book.rating) || book.rating < 0 || book.rating > 5 ||
      (book.num_pages != null && (!Number.isSafeInteger(book.num_pages) || book.num_pages < 1)) ||
      (book.cover && new URL(book.cover).protocol !== 'https:') ||
      !/^https:\/\/(www\.goodreads\.com|hardcover\.app)\//.test(book.link) ||
      [book.description, book.user_review].some(value => value != null && typeof value !== 'string') ||
      (book.user_read_at && !Number.isFinite(Date.parse(book.user_read_at)))) {
    throw new Error('Invalid book data');
  }
}

function prepare(rows, previous, migrate = false) {
  const byId = new Map();
  const byReview = new Map();
  for (const book of previous) {
    const review = book.link.match(/\/review\/show\/(\d+)/)?.[1];
    if (review) byReview.set(review, book);
    if (identity(book)) byId.set(identity(book), book);
  }
  const result = new Map();
  const matched = new Set();
  for (const row of rows) {
    if (!/^[1-9]\d*$/.test(row.id)) throw new Error('Missing book ID');
    const old = row.link ? previous.find(book => book.link === row.link) :
      byReview.get(row.review) || byId.get(row.id);
    if (old) matched.add(old);
    const book = normalize(row, old);
    validate(book);
    const existing = result.get(row.id);
    if (existing && JSON.stringify(existing) !== JSON.stringify(book)) throw new Error('Conflicting duplicate');
    result.set(row.id, book);
  }
  if (!result.size || (!migrate && matched.size < previous.length)) {
    throw new Error('Empty or incomplete library. Existing books preserved.');
  }
  return [...result.values()].sort((a, b) =>
    shelves.indexOf(a.shelves[0]) - shelves.indexOf(b.shelves[0]) ||
    (b.user_read_at || '').localeCompare(a.user_read_at || '') ||
    a.link.localeCompare(b.link, 'en'));
}

module.exports = { prepare };
