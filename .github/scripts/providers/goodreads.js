const { load } = require('cheerio');
const fs = require('node:fs/promises');
const path = require('node:path');

const origin = 'https://www.goodreads.com';
const shelves = ['currently-reading', 'read'];
const ratings = ['not rated', 'did not like it', 'it was ok', 'liked it', 'really liked it', 'it was amazing'];

function parsePage(html, shelf) {
  const $ = load(html);
  const rows = $('#books tr.book, #booksBody tr[id^="review_"]');
  if (!rows.length && !$('#books, #booksBody').text().match(/no books|no matching/i)) {
    throw new Error('Missing Goodreads shelf or unexpected layout');
  }
  const books = rows.toArray().map(row => {
    const cell = name => $(row).find('td.' + name + ' .value');
    const title = cell('title').find('a').first();
    const id = title.attr('href')?.match(/\/book\/show\/(\d+)/)?.[1];
    const review = row.attribs.id?.match(/^review_(\d+)$/)?.[1];
    const stars = cell('rating').find('.staticStars, .stars').first();
    const label = stars.attr('title')?.trim().toLowerCase();
    const count = stars.find('.staticStar.p10, .star.on').length;
    const cover = cell('cover').find('img');
    return {
      id, shelf, review,
      title: title.attr('title') || title.text(),
      author: cell('author').find('a').first().text().replace(/^([^,]+),\s*(.+)$/, '$2 $1'),
      cover: cover.attr('data-original') || cover.attr('src'),
      rating: label ? ratings.indexOf(label) : stars.length ? count : undefined,
      date: cell('date_read').find('.date_read_value').first().text().trim() || cell('date_read').text().trim(),
      pages: cell('num_pages').text().replace(/[,\s]/g, '').match(/^\d+/)?.[0],
      user_review: cell('review').find('[id^="freeText"]:not([id^="freeTextContainer"])').last().text().trim() || undefined,
    };
  });
  const next = $('.next_page:not(.disabled), a[rel="next"]').first();
  if (next.length && !next.attr('href')) throw new Error('Invalid pagination');
  return { books, more: !!next.length };
}

async function getPage(shelf, page) {
  if (process.env.BOOKS_HTML_DIR) {
    return fs.readFile(path.join(process.env.BOOKS_HTML_DIR, shelf + '-' + page + '.html'), 'utf8');
  }
  if (process.env.GOODREADS_AUTHORIZED !== 'true') throw new Error('Goodreads authorization required');
  const url = new URL('/review/list/143641038', origin);
  url.search = new URLSearchParams({ shelf, page, per_page: 100, sort: 'id', order: 'a' });
  const response = await fetch(url, {
    redirect: 'error', signal: AbortSignal.timeout(30000),
    headers: { 'User-Agent': 'PersonalSiteBooks/1.0 (+https://github.com/Lucs1590/Personal_Site)' },
  });
  if (!response.ok) throw new Error('Goodreads HTTP ' + response.status);
  return response.text();
}

async function collect(read = getPage) {
  const all = [];
  for (const shelf of shelves) {
    const seen = new Set();
    for (let page = 1; ; page++) {
      if (page > 100) throw new Error('Pagination limit exceeded');
      if (read === getPage && !process.env.BOOKS_HTML_DIR && all.length) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      const { books, more } = parsePage(await read(shelf, page), shelf);
      if (page > 1 && books.every(book => seen.has(book.id))) throw new Error('Repeated or empty page');
      books.forEach(book => seen.add(book.id));
      all.push(...books);
      if (!more) break;
    }
  }
  return all;
}

module.exports = { collect, parsePage, shelves };
