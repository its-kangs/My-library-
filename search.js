/* ------------------------------------------------------------------
   search.js: finding books to add.
   First it asks Open Library (free, no key needed) for real results.
   If that fails (offline, blocked, slow) it falls back to the small
   built-in list in data.js, so search never just breaks.
------------------------------------------------------------------- */
const Search = (() => {
  const API = 'https://openlibrary.org/search.json';

  /* Guess one of our genres from Open Library's subject tags. */
  function guessGenre(subjects) {
    const text = (subjects || []).join(' ').toLowerCase();
    for (const [genre, words] of Object.entries(GENRE_HINTS)) {
      if (words.some(w => text.includes(w))) return genre;
    }
    return '';
  }

  function local(q) {
    const s = q.toLowerCase();
    return CATALOG
      .filter(c => (c.title + ' ' + c.author).toLowerCase().includes(s))
      .slice(0, 6)
      .map(c => ({ title: c.title, author: c.author, genre: c.genre, cover: '' }));
  }

  /* Returns { results: [...], live: true|false }.
     Throws only when the caller cancelled the request on purpose. */
  async function run(q, outerSignal) {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 6000);
    const cancel = () => ctrl.abort();
    outerSignal.addEventListener('abort', cancel);
    try {
      const url = `${API}?q=${encodeURIComponent(q)}&limit=6&fields=title,author_name,cover_i,subject`;
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) throw new Error('bad status');
      const data = await res.json();
      const results = (data.docs || []).map(d => ({
        title: d.title || '',
        author: (d.author_name || [])[0] || '',
        genre: guessGenre(d.subject),
        cover: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : ''
      })).filter(r => r.title);
      return { results, live: true };
    } catch (e) {
      if (outerSignal.aborted) throw e;          /* user typed something newer */
      return { results: local(q), live: false };  /* network problem: use the offline list */
    } finally {
      clearTimeout(timeout);
      outerSignal.removeEventListener('abort', cancel);
    }
  }

  return { run };
})();
