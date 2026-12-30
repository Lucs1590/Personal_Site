# Updating the reading list

Use Node 24 from the repository root. Install the isolated dependencies and run the offline tests.

```sh
npm ci --prefix .github/scripts --ignore-scripts
npm test --prefix .github/scripts
```

The importer rewrites only `src/assets/static_data/books.ts`. Keep exports outside the repository. Review the diff before publishing. Titles, authors, ratings, public review text, dates, links, shelves and available metadata become public. Private Notes from CSV are ignored.

## Goodreads

The standard [terms](https://www.goodreads.com/about/terms) exclude automated extraction and [robots.txt](https://www.goodreads.com/robots.txt) disallows the shelf path. Scheduled collection is disabled by default. Only set repository variable `GOODREADS_AUTHORIZED=true` with explicit Goodreads permission for this use. The collector reads public pages for user 143641038 without credentials, follows numbered pages and stops on unexpected responses. It has been tested against fixtures only.

For a local import, [export your Goodreads library](https://www.goodreads.com/review/import) or save complete shelf pages as HTML. Use English, include the title, author, rating and date read columns, and name the pages read-1.html, read-2.html, currently-reading-1.html and so on. Include both shelves and every page. Use CSV if the layout differs or a shelf is empty.

```sh
BOOKS_PROVIDER=csv BOOKS_CSV="$HOME/Downloads/goodreads_library_export.csv" node .github/scripts/fetch-books.js
# Alternatively
BOOKS_HTML_DIR="$HOME/Downloads/shelves" node .github/scripts/fetch-books.js
git diff -- src/assets/static_data/books.ts
```

CSV lacks covers and descriptions. Existing metadata is matched by review ID or Goodreads book ID inferred from the link or cover. New CSV entries can lack images. Missing matches, conflicting duplicates and invalid data stop the import. For intentional removals or a provider migration, inspect the input first and append `--allow-removals` locally. Empty imports always fail.

## Optional Hardcover migration

Import the library into Hardcover first. Set HARDCOVER_TOKEN privately in your local environment. Run `BOOKS_PROVIDER=hardcover node .github/scripts/fetch-books.js --allow-removals` and review the complete replacement, including any private readings. Only after review and merging the migrated data, set Actions variable BOOKS_PROVIDER to hardcover and secret HARDCOVER_TOKEN to your token. This reads your account's reading and finished statuses. Verify the live GraphQL schema before enabling scheduled updates.

## Automation

On master, Update Books Data runs on the 1st and 15th at 00:00 UTC or manually. BOOKS_PROVIDER defaults to goodreads. CSV and saved HTML are local only. The workflow tests changes on pull requests with read-only permissions. Enabled scheduled updates open a pull request only when the generated file changes. No automatic merge.
