/* ------------------------------------------------------------------
   pets.js: the little creature that floats around for each genre.
   - It drifts to a new spot every few seconds.
   - Tap it: it hops, changes pose (if the genre has tap poses) and talks.
   - If you haven't finished a book in 7 days it falls asleep (sleepy
     pose if the genre has one, otherwise it just dims). Tap to wake it.
------------------------------------------------------------------- */
const Pet = (() => {
  const SLEEP_AFTER = 7 * 24 * 60 * 60 * 1000;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const file = name => `assets/pets/${name}.webp`;

  let wrap, img, bubble, genre, tapCount = 0, awake = false;
  let bubbleTimer, poseTimer, roamTimer, finishedIn = () => 0;

  const pick = list => list[Math.floor(Math.random() * list.length)];
  const isSleepy = () => !awake && Date.now() - Store.lastActivity() > SLEEP_AFTER;

  function show(name) { img.src = file(name); }

  /* Show the pet's resting pose for the current genre and mood. */
  function rest() {
    const p = GENRES[genre].pet;
    wrap.hidden = !p.idle.length;          /* a genre with no creature has no pet */
    if (!p.idle.length) return;
    const sleepy = isSleepy();
    wrap.classList.toggle('sleepy', sleepy);
    show(sleepy && p.sleepy.length ? p.sleepy[0] : p.idle[0]);
  }

  function say(text) {
    bubble.textContent = text;
    bubble.classList.add('on');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('on'), 3600);
  }

  function hop() {
    if (reduceMotion) return;
    wrap.classList.remove('hop');
    void wrap.offsetWidth;            /* restart the CSS animation */
    wrap.classList.add('hop');
  }

  function roam() {
    if (reduceMotion || isSleepy()) {
      wrap.style.left = Math.max(8, innerWidth - 150) + 'px';
      wrap.style.top = Math.max(120, innerHeight - 130) + 'px';
      return;
    }
    const w = wrap.offsetWidth || 100, h = wrap.offsetHeight || 100;
    /* Stay below the search bar and genre buttons so it never covers them. */
    const x = 96 + Math.random() * Math.max(10, innerWidth - w - 192);
    const y = 235 + Math.random() * Math.max(10, innerHeight - h - 255);
    wrap.style.left = x + 'px';
    wrap.style.top = y + 'px';
  }

  function onTap() {
    const p = GENRES[genre].pet;
    if (!p.idle.length) return;
    if (isSleepy()) {
      awake = true;
      rest();
      say("I'm awake! Did you finish a book?");
      return;
    }
    hop();
    if (p.tap.length) {
      show(p.tap[tapCount % p.tap.length]);
      clearTimeout(poseTimer);
      poseTimer = setTimeout(rest, 1900);
    }
    tapCount++;
    const n = finishedIn(genre);
    say(pick(GENRES[genre].says) + (n ? ` (${n} finished here)` : ''));
  }

  return {
    /* options.finishedIn(genre) tells the pet how many books you finished. */
    init(options) {
      wrap = document.getElementById('pet');
      img = wrap.querySelector('img');
      bubble = wrap.querySelector('.bubble');
      finishedIn = options.finishedIn;
      genre = options.genre;
      /* Load every pose now so swapping poses never flickers. */
      Object.values(GENRES).forEach(g =>
        [...g.pet.idle, ...g.pet.tap, ...g.pet.sleepy].forEach(n => { new Image().src = file(n); }));
      wrap.querySelector('button').addEventListener('click', onTap);
      rest();
      roam();
      roamTimer = setInterval(roam, 7000);
      addEventListener('resize', roam);
      if (isSleepy()) say('Zzz... tap me when you are back.');
    },
    setGenre(g) {
      genre = g;
      wrap.classList.add('swap');
      setTimeout(() => { rest(); wrap.classList.remove('swap'); }, 200);
      if (isSleepy()) say('Zzz...');
    },
    /* Called after you finish or add a book: wake up and celebrate. */
    cheer(text) {
      awake = true;
      rest();
      hop();
      say(text);
    }
  };
})();
