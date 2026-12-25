# My Library

A virtual bookshelf website. Search for books, add them to a to-be-read pile, mark them as reading,
and when you finish one, rate it out of 10. It lands on a carved wooden shelf for its genre: 9-10 on
the top shelf, 6-8 in the middle, 1-5 on the bottom. Each genre has its own colours, carvings and a
little creature that floats around the page.

## Run it on your computer

Open the folder in VS Code and use **Live Server** (or double-click `index.html`). There is nothing to install.
Your books are saved per web address, so keep using the same one (for example always `127.0.0.1:5500`).

(Live book search needs an internet connection. Without one it uses a small built-in list.)

## Put it online for free

**GitHub Pages**
1. Create a new repository on GitHub and upload everything in this folder.
2. Repository **Settings > Pages**, set the source to the `main` branch, and save.
3. After a minute your site is at `https://<your-username>.github.io/<repository-name>/`.

**Netlify (quickest)**
1. Go to app.netlify.com/drop.
2. Drag this whole folder onto the page. You get a link straight away.

## What is in the folder

```
index.html          the page
css/styles.css      all the styling
js/data.js          genres, shelf rows, arrange-by options, sample books, offline book list
js/config.js        your Supabase address and key (empty = no sign-in)
js/store.js         saving and loading your books, duplicates, re-reads, your own genres
js/cloud.js         sign in, and the online copy of your library
js/search.js        Open Library search, with the offline list as a fallback
js/shelves.js       draws the shelves and spines
js/pets.js          the floating creatures: poses, tapping, sleepy mood
js/app.js           ties it together: dialogs, search box, buttons, sign-in screens
js/vendor/          the Supabase library, kept here so nothing loads from elsewhere
supabase/schema.sql the database tables and privacy rules (run once)
assets/pets/        creature cut-outs (webp, transparent)
assets/strips/      carved shelf edges, 3 per genre
assets/fonts/       Pinyon Script and Cormorant Garamond
```

The scripts load in that order, and each one only uses things from the files above it.

## Change things

**Add a pet pose.** Put a transparent `.webp` in `assets/pets/`, then add its name (without `.webp`)
to that genre's `pet` list in `js/data.js`. `idle` is the floating pose, `tap` poses play in turn when
you tap the pet, and `sleepy` shows when you haven't finished a book for 7 days.

**Add a genre from the page.** Tap **+ Genre** next to the genre buttons. Pick a name, one of the seven
carved shelf styles, a creature (or none) and a colour. A genre you add can be removed again once it has no books.
Up to 12 of your own.

**Add a new built-in genre with its own artwork.** Copy one block in `GENRES` (`js/data.js`), give it a new key,
colours and lines to say. Then add `assets/strips/<key>-top.webp`, `-mid.webp`, `-low.webp` and a pet image.
Also add a few words to `GENRE_HINTS` so live search can guess it, and a name in `CREATURES` if the creature
should be offered to custom genres.

**Change the shelf cut-offs.** Edit `ROWS` in `js/data.js`.

**Arrange by.** The dropdown above the shelves orders the books inside each shelf: Rating (default, best first, so a 4 sits between the 5s and the 3s), Newest first, Title A to Z, or Tidy (tall to short). Edit `SORT_MODES` in `js/data.js` to add or rename options.

**Extra shelves.** When a shelf is full, the books carry on to another carved shelf underneath, labelled "continued". It re-flows when the window is resized, so a phone shows fewer books per shelf.

**Change the colours.** Each genre's `theme` in `js/data.js`, and the variables at the top of `css/styles.css`.

**Duplicates.** A book already in your library cannot be added again. Titles are compared ignoring capitals,
punctuation and a leading "The/A/An", and the author must match (or be blank on one side). Search results
show "On your shelf" for books you own and open that copy instead.

**Re-reading.** Open a finished book and tap **Read it again**. It stays on its shelf and also appears under
"Reading now". When you tap **Finished re-reading** the new rating is saved and the book keeps a list of
every time you read it.

## Sign-in and the online database (optional)

Without this, your books live in the browser only. To let people create accounts and keep their library
on every device, use Supabase (free plan is enough to start):

1. Create an account and a **New project** at supabase.com. Choose the region closest to you.
2. In the project, open **SQL Editor > New query**, paste all of `supabase/schema.sql`, and press **Run**.
   This creates the tables and the rules that make every person see only their own books.
3. Open **Project Settings > API**. Copy the **Project URL** and the **anon public** key into `js/config.js`.
   Never use the `service_role` key anywhere in this site.
4. Open **Authentication > URL Configuration**. Set **Site URL** to where the site runs (for example
   `http://127.0.0.1:5500` while testing, and your real address once it is online). Add both under **Redirect URLs**
   so confirmation and password-reset emails come back to the right place.
5. Reload the site. A **Sign in** button appears at the top right.

Good to know:
- New accounts get a confirmation email by default. The built-in email sender is limited to a few emails an hour, so
  for real users set up your own sender under **Authentication > Emails** (SMTP).
- The first time someone signs in, books already saved in that browser can be added to the account.
- Changes upload about a second after you make them. The top right says "Saved online" when they have arrived.
  If you are offline it keeps trying and your books are safe on the device meanwhile.
- It is built for one person using one device at a time: if two devices change the same book, the last save wins.
- Signing out removes that account's copy from the device. Spine photos are stored inside each book's record.

## Your data

Without an account, books are saved in the browser you use, on that device only. If you clear browser data they
are gone, so use **Export library** now and then. **Import** puts a backup back (it replaces what is there and skips
repeats). The backup also holds your own genres, read history and spine photos.

## Not built yet

- The raven suggesting books from other genres based on what you rate highly
- Uploading your own creature artwork for a custom genre
- Sharing a shelf with other readers
