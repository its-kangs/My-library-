/* ------------------------------------------------------------------
   cloud.js: sign in, and keep your library in an online database.
   Uses Supabase (see README). If js/config.js is empty, this does
   nothing and the site stays a browser-only library.

   How syncing works:
   - Store keeps the library in memory and in this browser, as always.
   - After any change, a second later, this file compares the library
     with what it last sent and uploads only what changed (new or edited
     books, deleted books, and your settings).
   - Signing in downloads your library; the newest save wins. It is
     built for one person using one device at a time.
------------------------------------------------------------------- */
const Cloud = (() => {
  const enabled = () => !!(CONFIG.supabaseUrl && CONFIG.supabaseAnonKey);
  const PAGE = 1000;

  let client = null, user = null, adoptP = null;
  let ready = false;                     /* true once this account's data has been downloaded */
  let status = enabled() ? 'off' : 'disabled';   /* disabled | off | syncing | synced | offline | unavailable */
  let pushTimer, retryTimer, pushing = false, again = false;
  let sentBooks = new Map(), sentSettings = '';
  const subs = [];

  const emit = ev => subs.forEach(fn => { try { fn(ev); } catch (e) { /* a screen bug must not stop syncing */ } });
  function setStatus(s) { status = s; emit({ type: 'status' }); }
  const ok = async q => { const r = await q; if (r.error) throw r.error; return r; };

  function loadLib() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'js/vendor/supabase.js';
      s.onload = resolve;
      s.onerror = () => reject(new Error('Could not load the sign-in code.'));
      document.head.appendChild(s);
    });
  }

  /* ---------- download ---------- */
  async function pull() {
    const rows = [];
    for (let from = 0; ; from += PAGE) {
      const { data } = await ok(client.from('books').select('id,data').order('id').range(from, from + PAGE - 1));
      rows.push(...data);
      if (data.length < PAGE) break;
    }
    const { data: s } = await ok(client.from('settings').select('data').maybeSingle());
    Store.replaceAll(rows.map(r => ({ ...r.data, id: r.id })), s && s.data);
    const snap = Store.snapshot();
    sentBooks = new Map(snap.books.map(b => [b.id, JSON.stringify(b)]));
    sentSettings = s ? JSON.stringify(snap.settings) : '';        /* no settings row yet: upload ours */
    ready = true;
  }

  function adopt(u) {
    if (user && user.id === u.id) return adoptP;
    user = u; ready = false;
    Store.useAccount(u.id);
    setStatus('syncing');
    emit({ type: 'loading' });
    adoptP = (async () => {
      try { await pull(); setStatus('synced'); }
      catch (e) { setStatus('offline'); retryLater(); }
      emit({ type: 'signin' });
      offerGuestBooks();
    })();
    return adoptP;
  }

  function leave() {
    if (!user) return;
    const id = user.id;
    user = null; ready = false; adoptP = null;
    clearTimeout(pushTimer); clearTimeout(retryTimer);
    Store.forgetAccount(id);
    Store.useGuest();
    setStatus('off');
    emit({ type: 'signout' });
  }

  /* After first signing in, offer to bring over books saved on this browser as a guest. */
  function offerGuestBooks() {
    if (!user || !ready) return;
    const flag = 'bookshelf-offered-' + user.id;
    let seen = false;
    try { seen = !!localStorage.getItem(flag); } catch (e) { /* ignore */ }
    const n = Store.guestBooks().length;
    if (!seen && n) emit({ type: 'guest-offer', count: n });
  }
  function answerGuestOffer(accept) {
    try { localStorage.setItem('bookshelf-offered-' + user.id, '1'); } catch (e) { /* ignore */ }
    if (!accept) return 0;
    const added = Store.mergeBooks(Store.guestBooks());
    return added;
  }

  /* ---------- upload ---------- */
  function schedulePush(delay) {
    if (!user || !ready) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(push, delay == null ? 900 : delay);
  }
  function retryLater() {
    clearTimeout(retryTimer);
    retryTimer = setTimeout(async () => {
      if (!user) return;
      if (!ready) { try { await pull(); setStatus('synced'); emit({ type: 'signin' }); } catch (e) { retryLater(); } }
      else push();
    }, 15000);
  }

  async function push() {
    if (!user || !ready) return true;
    if (pushing) { again = true; return true; }
    pushing = true;
    let good = true;
    setStatus('syncing');
    try {
      const snap = Store.snapshot();
      const now = new Map(snap.books.map(b => [b.id, JSON.stringify(b)]));
      const up = [...now.keys()].filter(id => sentBooks.get(id) !== now.get(id));
      const del = [...sentBooks.keys()].filter(id => !now.has(id));
      for (let i = 0; i < up.length; i += 40) {
        const part = up.slice(i, i + 40);
        const stamp = new Date().toISOString();
        await ok(client.from('books').upsert(
          part.map(id => ({ user_id: user.id, id, data: JSON.parse(now.get(id)), updated_at: stamp })), { onConflict: 'user_id,id' }));
        part.forEach(id => sentBooks.set(id, now.get(id)));
      }
      for (let i = 0; i < del.length; i += 100) {
        const part = del.slice(i, i + 100);
        await ok(client.from('books').delete().in('id', part));
        part.forEach(id => sentBooks.delete(id));
      }
      const sj = JSON.stringify(snap.settings);
      if (sj !== sentSettings) {
        await ok(client.from('settings').upsert({ user_id: user.id, data: snap.settings, updated_at: new Date().toISOString() }, { onConflict: 'user_id' }));
        sentSettings = sj;
      }
      setStatus('synced');
    } catch (e) {
      good = false;
      setStatus('offline');
      retryLater();
    } finally {
      pushing = false;
      if (again) { again = false; schedulePush(300); }
    }
    return good;
  }

  /* ---------- account actions (each returns { error } or a result) ---------- */
  const friendly = e => {
    const m = String((e && e.message) || e || '');
    if (/invalid login/i.test(m)) return "That email and password don't match.";
    if (/email not confirmed/i.test(m)) return 'Please confirm your email first. Check your inbox for the link.';
    if (/rate limit|too many/i.test(m)) return 'Too many tries. Wait a minute and try again.';
    if (/password/i.test(m) && /(short|least|weak)/i.test(m)) return 'Choose a longer password (at least 8 characters).';
    if (/failed to fetch|network/i.test(m)) return 'Could not reach the sign-in service. Check your connection.';
    return m || 'Something went wrong. Try again.';
  };

  return {
    enabled,
    status: () => status,
    user: () => user,
    on: fn => subs.push(fn),

    /* Looks like a saved sign-in exists, so the page can wait instead of flashing the guest library. */
    maybeSignedIn() {
      try { return Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k)); } catch (e) { return false; }
    },

    async init() {
      if (!enabled()) return false;
      try {
        await loadLib();
        client = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey,
          { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
      } catch (e) { setStatus('unavailable'); emit({ type: 'ready' }); return false; }

      Store.onChange(() => schedulePush());
      client.auth.onAuthStateChange((event, session) => {
        setTimeout(() => {                       /* never call the client from inside this callback */
          if (event === 'PASSWORD_RECOVERY') emit({ type: 'recovery' });
          if (event === 'SIGNED_OUT') leave();
          else if (session && session.user) adopt(session.user);
        }, 0);
      });
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') push(); });

      try {
        const { data } = await client.auth.getSession();
        if (data.session) await adopt(data.session.user);
      } catch (e) { /* no session: stay a guest */ }
      emit({ type: 'ready' });
      return true;
    },

    async signIn(email, password) {
      const { error } = await client.auth.signInWithPassword({ email, password });
      return error ? { error: friendly(error) } : {};
    },
    async signUp(email, password) {
      const { data, error } = await client.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) return { error: friendly(error) };
      return data.session ? {} : { confirm: true };
    },
    async resetPassword(email) {
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
      return error ? { error: friendly(error) } : {};
    },
    async setPassword(password) {
      const { error } = await client.auth.updateUser({ password });
      return error ? { error: friendly(error) } : {};
    },
    /* Sends any last changes first. If that fails, says so unless force is true. */
    async signOut(force) {
      if (user && ready) {
        clearTimeout(pushTimer);
        const good = await push();
        if (!good && !force) return { unsynced: true };
      }
      await client.auth.signOut();
      if (user) leave();            /* in case the sign-out event is slow */
      return {};
    },
    syncNow: () => push(),
    answerGuestOffer
  };
})();
