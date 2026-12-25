/* ------------------------------------------------------------------
   data.js: everything that is "content" rather than "logic".
   To add a genre, copy one block in GENRES and add its images to
   assets/strips/ and assets/pets/.
------------------------------------------------------------------- */

/* Each genre has: a label, a colour theme, what its pet says, and the
   image files the pet can use. Pet images live in assets/pets/<name>.webp.
     idle   = the normal floating pose
     tap    = poses shown when you tap the pet (picked in turn)
     sleepy = shown when you haven't logged a book for a while        */
const GENRES = {
  romance: {
    label: 'Romance',
    theme: { from: '#4A2630', to: '#1d0c12', accent: '#A8434F' },
    pet: { idle: ['romance-idle'], tap: ['romance-tap'], sleepy: ['romance-sleepy'] },
    says: ['Another love story? My wings are fluttering.', 'Some books are worth reading twice.']
  },
  mystery: {
    label: 'Mystery',
    theme: { from: '#24332D', to: '#0e1713', accent: '#3F6B57' },
    pet: { idle: ['mystery-idle'], tap: ['mystery-tap'], sleepy: ['mystery-sleepy'] },
    says: ['Whooo did it?', 'I am holding the lantern. You find the clues.']
  },
  fantasy: {
    label: 'Fantasy',
    theme: { from: '#31294A', to: '#120e1f', accent: '#6A4FA3' },
    pet: { idle: ['fantasy-idle'], tap: ['fantasy-tap'], sleepy: ['fantasy-sleepy'] },
    says: ['*hic* Sorry, embers.', 'Take me to another world.']
  },
  thriller: {
    label: 'Thriller',
    theme: { from: '#262D35', to: '#0d1014', accent: '#5C6B7A' },
    pet: { idle: ['thriller-tap3'], tap: ['thriller-tap2', 'thriller-tap1'], sleepy: [] },
    says: ['Are you sure you can trust them?', 'I have been watching. Keep reading.']
  },
  poetry: {
    label: 'Poetry',
    theme: { from: '#1F2C52', to: '#0b1124', accent: '#3E5A9A' },
    pet: { idle: ['poetry-idle'], tap: ['poetry-tap1'], sleepy: ['poetry-sleepy'] },
    says: ['Ink never lies.', 'Read it aloud. Poems like that.']
  },
  classics: {
    label: 'Classics',
    theme: { from: '#40301F', to: '#1b130a', accent: '#8A6A3E' },
    pet: { idle: ['classics-idle'], tap: ['classics-tap'], sleepy: [] },
    says: ['A fine choice. Ahem.', 'They are classics for a reason.']
  },
  horror: {
    label: 'Horror',
    theme: { from: '#341616', to: '#120707', accent: '#8B2424' },
    pet: { idle: ['horror-idle'], tap: ['horror-tap'], sleepy: ['horror-sleepy'] },
    says: ['Do not look behind the shelf.', 'Read this one with the lights on.']
  }
};

/* The creatures you can give a genre you add yourself (one per built-in genre). */
const CREATURES = {
  romance: 'Moth', mystery: 'Owl', fantasy: 'Dragon', thriller: 'Raven',
  poetry: 'Quill sprite', classics: 'Bookworm', horror: 'Bat'
};

/* The "Arrange by" choices. Books are always grouped onto shelves by rating;
   this decides the order of the books inside each shelf. */
const SORT_MODES = [
  { key: 'rating', label: 'Rating (best first)' },
  { key: 'newest', label: 'Newest first' },
  { key: 'az', label: 'Title A to Z' },
  { key: 'tidy', label: 'Tidy (tall to short)' }
];

/* Shelf rows inside every genre, from best-loved to least. */
const ROWS = [
  { key: 'top', name: 'Top shelf', note: 'favourites', range: '9-10', test: r => r >= 9 },
  { key: 'mid', name: 'Middle shelf', note: 'good reads', range: '6-8', test: r => r >= 6 && r < 9 },
  { key: 'low', name: 'Bottom shelf', note: 'so-so', range: '1-5', test: r => r < 6 }
];

/* Words in a book's subjects that hint at a genre (used by live search). */
const GENRE_HINTS = {
  romance: ['romance', 'love stories', 'courtship'],
  mystery: ['mystery', 'detective', 'crime'],
  fantasy: ['fantasy', 'dragons', 'magic', 'wizards'],
  thriller: ['thriller', 'suspense', 'psychological'],
  poetry: ['poetry', 'poems', 'poets'],
  classics: ['classic', 'classics', 'victorian'],
  horror: ['horror', 'gothic', 'vampires', 'ghost', 'supernatural']
};

/* Offline fallback for search: used when Open Library can't be reached. */
const CATALOG = `Pride and Prejudice|Jane Austen|romance
Jane Eyre|Charlotte Brontë|romance
Persuasion|Jane Austen|romance
Emma|Jane Austen|romance
Outlander|Diana Gabaldon|romance
Me Before You|Jojo Moyes|romance
The Hound of the Baskervilles|Arthur Conan Doyle|mystery
And Then There Were None|Agatha Christie|mystery
Murder on the Orient Express|Agatha Christie|mystery
The Name of the Rose|Umberto Eco|mystery
The Hobbit|J.R.R. Tolkien|fantasy
A Game of Thrones|George R.R. Martin|fantasy
Circe|Madeline Miller|fantasy
The Name of the Wind|Patrick Rothfuss|fantasy
Gone Girl|Gillian Flynn|thriller
The Silent Patient|Alex Michaelides|thriller
Rebecca|Daphne du Maurier|thriller
The Girl on the Train|Paula Hawkins|thriller
Milk and Honey|Rupi Kaur|poetry
The Raven|Edgar Allan Poe|poetry
Leaves of Grass|Walt Whitman|poetry
Great Expectations|Charles Dickens|classics
Wuthering Heights|Emily Brontë|classics
Crime and Punishment|Fyodor Dostoevsky|classics
Little Women|Louisa May Alcott|classics
Dracula|Bram Stoker|horror
Frankenstein|Mary Shelley|horror
The Shining|Stephen King|horror`
  .split('\n').map(l => { const [t, a, g] = l.split('|'); return { title: t, author: a, genre: g }; });

/* Sample books so a first visit does not look empty.
   [title, author, genre, status, rating-or-progress, date added]      */
const SAMPLES = [
  ['Pride and Prejudice', 'Jane Austen', 'romance', 'finished', 10, '2026-09-02'],
  ['Jane Eyre', 'Charlotte Brontë', 'romance', 'finished', 10, '2026-09-15'],
  ['Persuasion', 'Jane Austen', 'romance', 'finished', 9, '2026-08-20'],
  ['Outlander', 'Diana Gabaldon', 'romance', 'finished', 7, '2026-07-11'],
  ['Me Before You', 'Jojo Moyes', 'romance', 'finished', 6, '2026-06-03'],
  ['Gone Girl', 'Gillian Flynn', 'thriller', 'finished', 9, '2026-09-28'],
  ['Rebecca', 'Daphne du Maurier', 'thriller', 'finished', 8, '2026-08-02'],
  ['The Hound of the Baskervilles', 'Arthur Conan Doyle', 'mystery', 'finished', 8, '2026-07-19'],
  ['The Hobbit', 'J.R.R. Tolkien', 'fantasy', 'finished', 9, '2026-05-14'],
  ['Great Expectations', 'Charles Dickens', 'classics', 'finished', 7, '2026-04-22'],
  ['Dracula', 'Bram Stoker', 'horror', 'finished', 10, '2026-10-01'],
  ['The Raven', 'Edgar Allan Poe', 'poetry', 'finished', 8, '2026-03-30'],
  ['The Silent Patient', 'Alex Michaelides', 'thriller', 'tbr', 0, '2026-10-05'],
  ['Circe', 'Madeline Miller', 'fantasy', 'tbr', 0, '2026-10-06'],
  ['Wuthering Heights', 'Emily Brontë', 'classics', 'reading', 40, '2026-10-07']
];
