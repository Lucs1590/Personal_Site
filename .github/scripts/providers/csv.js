const fs = require('node:fs/promises');
const { parse } = require('csv-parse/sync');
const { shelves } = require('./goodreads');

async function collect() {
  const csv = await fs.readFile(process.env.BOOKS_CSV, 'utf8');
  return parse(csv, { columns: true, bom: true, skip_empty_lines: true })
    .filter(row => shelves.includes(row['Exclusive Shelf']))
    .map(row => ({
      id: row['Book Id'], title: row.Title, author: row.Author,
      shelf: row['Exclusive Shelf'], rating: row['My Rating'],
      date: row['Date Read'], pages: row['Number of Pages'], user_review: row['My Review'],
    }));
}

module.exports = { collect };
