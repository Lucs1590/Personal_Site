const fs = require('node:fs/promises');
const path = require('node:path');
const { prepare } = require('./utils/validate-books');
const providers = new Map([
  ['goodreads', require('./providers/goodreads')],
  ['csv', require('./providers/csv')],
  ['hardcover', require('./providers/hardcover')],
]);
const output = path.join(__dirname, '../../src/assets/static_data/books.ts');

async function update(provider, file = output) {
  if (!provider) throw new Error('Unknown BOOKS_PROVIDER');
  const source = await fs.readFile(file, 'utf8');
  const previous = JSON.parse(source.trim().replace(/^export const books = /, '').replace(/;$/, ''));
  const rows = await provider.collect();
  const books = prepare(rows, previous, !process.env.CI && process.argv.includes('--allow-removals'));
  const data = 'export const books = ' + JSON.stringify(books, null, 2) + ';\n';
  if (data === source) return;
  const temp = file + '.' + process.pid + '.tmp';
  try {
    await fs.writeFile(temp, data);
    await fs.rename(temp, file);
  } finally {
    await fs.rm(temp, { force: true });
  }
  console.log('Updated ' + books.length + ' books');
}

if (require.main === module) {
  update(providers.get(process.env.BOOKS_PROVIDER || 'goodreads')).catch(error => {
    console.error('Book update failed:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { update };
