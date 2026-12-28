const query = `query Library($offset: Int!) {
  me {
    user_books(where: {status_id: {_in: [2, 3]}}, order_by: {id: asc}, limit: 50, offset: $offset) {
      status_id rating
      user_book_reads(order_by: {finished_at: desc_nulls_last}, limit: 1) { finished_at }
      book { id title slug pages description image { url } cached_contributors }
    }
  }
}`;

async function collect(request = fetch) {
  const token = process.env.HARDCOVER_TOKEN;
  if (!token) throw new Error('Missing HARDCOVER_TOKEN');
  const books = [];
  for (let offset = 0; offset < 10000; offset += 50) {
    const response = await request('https://api.hardcover.app/v1/graphql', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30000),
      headers: { Authorization: 'Bearer ' + token.replace(/^Bearer /i, ''), 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { offset } }),
    });
    if (!response.ok) throw new Error('Hardcover HTTP ' + response.status);
    const { data, errors } = await response.json();
    const rows = data?.me?.[0]?.user_books;
    if (errors?.length || !Array.isArray(rows)) throw new Error('Invalid Hardcover response');
    for (const { book, status_id, rating, user_book_reads } of rows) {
      if (!/^[\w-]+$/.test(book.slug || '')) throw new Error('Invalid slug');
      books.push({
        id: String(book.id), title: book.title, author: book.cached_contributors[0]?.name,
        shelf: status_id === 2 ? 'currently-reading' : 'read', rating: rating ?? 0,
        date: user_book_reads[0]?.finished_at, description: book.description, pages: book.pages,
        cover: book.image?.url, link: 'https://hardcover.app/books/' + book.slug,
      });
    }
    if (rows.length < 50) return books;
  }
  throw new Error('Hardcover pagination limit exceeded');
}

module.exports = { collect };
