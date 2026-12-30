const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { collect, parsePage } = require('./providers/goodreads');
const { prepare } = require('./utils/validate-books');
const { update } = require('./fetch-books');

function page(id, next = false) {
  return `<table id="books"><tr class="book" id="review_9${id}">
    <td class="field title"><div class="value"><a href="/book/show/${id}-book">Fé &amp; trabalho</a></div></td>
    <td class="field author"><div class="value"><a>Keller, Tim</a></div></td>
    <td class="field rating"><div class="value"><span class="staticStars" title="liked it"></span></div></td>
    <td class="field date_read"><div class="value">Mar 02, 2026</div></td>
    </tr></table>${next ? '<a class="next_page" href="?page=2">next</a>' : ''}`;
}

const book = parsePage(page(1), 'read').books[0];

test('reads both shelves and follows pagination', async () => {
  const rows = await collect(async (shelf, n) => shelf === 'read' ? page(n, n === 1) : page(3));
  const books = prepare(rows, []);
  assert.equal(books.length, 3);
  assert.deepEqual(books[0].shelves, ['currently-reading']);
  assert.equal(books[1].rating, 3);
  assert.equal(books[1].title, 'Fé & trabalho');
  assert.equal(books[1].author, 'Tim Keller');
  assert.equal(books[1].user_read_at, '2026-03-02T12:00:00.000Z');
  assert.deepEqual(prepare(rows.reverse(), []), books);
});

test('rejects sign-in walls and pagination loops', async () => {
  assert.throws(() => parsePage('<form>Login</form>', 'read'));
  await assert.rejects(collect(async () => page(1, true)), /Repeated/);
});

test('deduplicates identical records and rejects inconsistent inputs', () => {
  assert.equal(prepare([book, book], []).length, 1);
  for (const patch of [{ rating: 6 }, { title: '' }, { date: '2026/02/30' },
    { pages: -1 }, { shelf: 'other' }, { cover: 'javascript:alert(1)' }, { id: undefined }]) {
    assert.throws(() => prepare([{ ...book, ...patch }], []));
  }
  assert.throws(() => prepare([book, { ...book, shelf: 'currently-reading' }], []));
});

async function directory(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'books-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  return dir;
}

test('empty and partial responses leave the previous file intact', async t => {
  const file = path.join(await directory(t), 'books.ts');
  const original = 'export const books = ' + JSON.stringify(prepare([book], [])) + ';';
  await fs.writeFile(file, original);
  for (const rows of [[], [{ ...book, id: '5', review: '8' }]]) {
    await assert.rejects(update({ collect: async () => rows }, file));
    assert.equal(await fs.readFile(file, 'utf8'), original);
  }
});

test('CSV keeps cached metadata, excludes private notes and is idempotent', async t => {
  const dir = await directory(t);
  const file = path.join(dir, 'books.ts');
  process.env.BOOKS_CSV = path.join(dir, 'books.csv');
  await fs.writeFile(process.env.BOOKS_CSV, 'Book Id,Title,Author,Exclusive Shelf,My Rating,Date Read,Private Notes\n1,"A, B",Sam,read,4,2026/03/02,secret\n2,C,Sam,to-read,0,,secret');
  const old = { ...prepare([book], [])[0], cover: 'https://i.gr-assets.com/books/123/1.jpg', description: 'Cached' };
  await fs.writeFile(file, 'export const books = ' + JSON.stringify([old]) + ';');
  const csv = require('./providers/csv');
  await update(csv, file);
  const data = await fs.readFile(file, 'utf8');
  assert.match(data, /Cached/);
  assert.match(data, /A, B/);
  assert.doesNotMatch(data, /secret|to-read/);
  await update(csv, file);
  assert.equal(await fs.readFile(file, 'utf8'), data);
});

test('Hardcover handles partial GraphQL errors and maps finished books', async () => {
  process.env.HARDCOVER_TOKEN = 'fixture';
  const hardcover = require('./providers/hardcover');
  const mock = body => async () => ({ ok: true, json: async () => body });
  await assert.rejects(hardcover.collect(mock({ errors: [{}] })));
  const row = { status_id: 3, rating: 4.5, user_book_reads: [],
    book: { id: 1, slug: 'abc', title: 'ABC', cached_contributors: [{ name: 'Sam' }] } };
  const rows = await hardcover.collect(mock({ data: { me: [{ user_books: [row] }] } }));
  assert.equal(prepare(rows, [])[0].rating, 4.5);
});

test('restores the primary shelf while retaining custom tags', () => {
  const old = { ...prepare([book], [])[0], shelves: ['favorites'] };
  assert.deepEqual(prepare([book], [old])[0].shelves, ['read', 'favorites']);
});

test('online collection requires authorization', async () => {
  delete process.env.GOODREADS_AUTHORIZED;
  delete process.env.BOOKS_HTML_DIR;
  await assert.rejects(collect(), /authorization/);
});
