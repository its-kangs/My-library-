/* ------------------------------------------------------------------
   shelves.js: draws the bookcase for one genre.
   - Finished books go onto a tier by rating (top 9-10, middle 6-8, bottom 1-5).
   - If a tier has more books than fit across, it continues onto another
     carved shelf underneath, so the bookcase grows as your library grows.
   - "Arrange by" decides the order of the books inside a tier.
   A book with a spine photo shows the photo; otherwise it gets a
   generated spine whose colour and size come from its title.
------------------------------------------------------------------- */
const Shelves = (() => {
  const COLORS = ['#6B2A2F', '#1F3A2E', '#2B3A55', '#5A3E2B', '#8E2F3B', '#3F5B4C', '#4A2F4F', '#7A5A2E', '#2E2A3A', '#6A3B1F'];
  const GAP = 2;              /* space between spines, in px (matches the CSS gap) */
  const FRAME = 48;           /* side posts (2 x 10px) plus shelf padding (2 x 14px) */
  const PHOTO = { w: 34, h: 118 };   /* a spine photo's approximate size on the shelf */

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

  /* How big a book's spine is. Used for drawing, for "Tidy" order, and for
     working out how many books fit on a shelf. */
  function metrics(b) {
    if (b.spine) return { w: PHOTO.w, h: PHOTO.h, fs: 13 };
    const h = hash(b.title), len = b.title.length;
    const fs = len > 26 ? 11 : (len > 18 ? 12 : 13);                 /* long titles get smaller type */
    const need = 30 + len * fs * 0.55;                                /* height the words need */
    return { w: 24 + h % 14, h: Math.round(Math.min(160, Math.max(100 + h % 14, need))), fs };
  }

  function spine(b) {
    const label = `${b.title}${b.author ? ' by ' + b.author : ''}, rated ${b.rating} out of 10`;
    if (b.spine) {
      return `<button class="sp photo" data-id="${b.id}" aria-label="${esc(label)}" title="${esc(b.title)}"><img src="${b.spine}" alt=""></button>`;
    }
    const h = hash(b.title), m = metrics(b);
    const gold = h % 3 === 0 ? 'border-top:5px solid #C9A24B;border-bottom:5px solid #C9A24B;' : (h % 3 === 1 ? 'border-top:3px solid #C9A24B;' : '');
    return `<button class="sp" data-id="${b.id}" aria-label="${esc(label)}" title="${esc(b.title)}" ` +
           `style="height:${m.h}px;width:${m.w}px;font-size:${m.fs}px;background:${COLORS[h % COLORS.length]};${gold}"><span>${esc(b.title)}</span></button>`;
  }

  /* Order the books inside one tier. */
  const bare = t => t.toLowerCase().replace(/^(the|a|an)\s+/, '');
  function arrange(list, mode) {
    const byRating = (a, b) => b.rating - a.rating || b.added.localeCompare(a.added);
    const byTitle = (a, b) => bare(a.title).localeCompare(bare(b.title));
    const sorters = {
      rating: byRating,
      newest: (a, b) => b.added.localeCompare(a.added) || b.rating - a.rating,
      az: (a, b) => byTitle(a, b) || b.rating - a.rating,
      tidy: (a, b) => metrics(b).h - metrics(a).h || byRating(a, b)
    };
    return [...list].sort(sorters[mode] || byRating);
  }

  /* Cut one tier's books into shelves that each fit the available width. */
  function split(list, usable) {
    const shelves = [[]];
    let used = 0;
    for (const b of list) {
      const w = metrics(b).w + GAP;
      if (used + w > usable && shelves[shelves.length - 1].length) { shelves.push([]); used = 0; }
      shelves[shelves.length - 1].push(b);
      used += w;
    }
    return shelves;
  }

  function shelfHTML(genre, r, books, index) {
    const inside = books.length ? books.map(spine).join('') : '<span class="empty">Nothing on this shelf yet</span>';
    const plate = index === 0 ? `${r.name} &middot; ${r.note} &middot; ${r.range}` : `${r.name} &middot; continued`;
    return `<div class="row ${r.key}">
      <div class="books">${inside}</div>
      <div class="edge" style="background-image:url(assets/strips/${GENRES[genre].carving || genre}-${r.key}.webp)">
        <span class="plate">${plate}</span>
      </div>
    </div>`;
  }

  return {
    /* Draws the shelves into el. options.sort is a key from SORT_MODES. */
    render(el, genre, allBooks, options) {
      const finished = allBooks.filter(b => b.genre === genre && b.status === 'finished');
      const usable = Math.max(120, (el.clientWidth || 600) - FRAME - 6);
      el.innerHTML = ROWS.map(r => {
        const tier = arrange(finished.filter(b => r.test(b.rating)), options.sort);
        return split(tier, usable).map((books, i) => shelfHTML(genre, r, books, i)).join('');
      }).join('');
      return finished.length;
    },
    esc, hash, COLORS
  };
})();
