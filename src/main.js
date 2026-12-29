import { FILMS, WORDS } from './films.js';

const $ = (id) => document.getElementById(id);
const film = $('film'), gate = $('gate'), title = $('title'), playLabel = $('playLabel');
const links = $('links'), note = $('note'), langs = $('langs');

const upright = matchMedia('(orientation: portrait)');
const params = new URLSearchParams(location.search);
let lang = Object.hasOwn(FILMS, params.get('lang') ?? '') ? params.get('lang') : 'pt';
let player = null;      // the YouTube player, once play has been pressed
let ready = false;
let onScreen = null;    // the video id that is loaded
let nudge = 0;

// a vertical film that YouTube won't open gives its place to the wide one
const refused = new Set();
const videoId = () => {
  const { wide, tall } = FILMS[lang];
  return upright.matches && tall && !refused.has(tall) ? tall : wide;
};

// ── the words on the page ─────────────────────────────
function write() {
  const w = WORDS[lang], ended = document.body.dataset.state === 'end';
  document.documentElement.lang = w.html;
  document.title = w.title;
  title.textContent = ended ? w.end : w.title;
  playLabel.textContent = ended ? w.again : w.play;
  links.hidden = !ended;
  for (const b of langs.children) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
}

// one quiet line in the strip under the film, never on top of the player
function say(text = '', withLink = false) {
  note.replaceChildren(text);
  if (!withLink) return;
  const a = document.createElement('a');
  a.href = `https://www.youtube.com/watch?v=${videoId()}`;
  a.textContent = WORDS[lang].out;
  note.append(' · ', a);
}
const turnHint = () => (upright.matches && innerWidth < 700 && videoId() === FILMS[lang].wide ? WORDS[lang].turn : '');

function setState(s) {
  document.body.dataset.state = s;
  gate.hidden = s === 'film';
  film.hidden = s !== 'film';
  write();
}

// ── YouTube's player ──────────────────────────────────
const api = new Promise((resolve) => {
  if (window.YT?.Player) return resolve(true);
  window.onYouTubeIframeAPIReady = () => resolve(true);
  const s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.onerror = () => resolve(false);
  document.head.append(s);
});

// some browsers (Safari above all) refuse to start sound inside someone else's
// frame: YouTube then shows its own play button, and the strip says to tap it
function waitForPicture() {
  clearTimeout(nudge);
  nudge = setTimeout(() => say(WORDS[lang].tap, true), 5000);
}

function onState({ data }) {
  const S = window.YT.PlayerState;
  if (data === S.PLAYING) { clearTimeout(nudge); say(turnHint()); }
  if (data === S.BUFFERING) clearTimeout(nudge);
  if (data === S.ENDED) finish();
}

function open(id) {
  onScreen = id;
  ready = false;
  const seat = document.createElement('div');
  film.replaceChildren(seat);
  player = new window.YT.Player(seat, {
    width: '100%', height: '100%', videoId: id,
    playerVars: { autoplay: 1, playsinline: 1, rel: 0, hl: WORDS[lang].html, origin: location.origin },
    events: {
      onReady: () => {
        ready = true;
        player.getIframe().focus();
        if (onScreen !== videoId()) swap();   // language or shape changed meanwhile
      },
      onStateChange: onState,
      onAutoplayBlocked: () => { clearTimeout(nudge); say(WORDS[lang].tap); },
      onError: () => {
        clearTimeout(nudge);
        if (onScreen === FILMS[lang].tall) { refused.add(onScreen); say(turnHint()); return swap(); }
        say(WORDS[lang].broken, true);
      },
    },
  });
}

// without YouTube's script the film still plays, only without keeping the place
function openPlain(id) {
  onScreen = id;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0&hl=${WORDS[lang].html}`;
  f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  f.allowFullscreen = true;
  f.title = WORDS[lang].title;
  film.replaceChildren(f);
}

function swap() {
  const id = videoId();
  if (document.body.dataset.state !== 'film' || id === onScreen) return;
  if (!player) { if (onScreen) openPlain(id); return; }
  if (!ready) return;                         // onReady looks again
  onScreen = id;
  const at = { videoId: id, startSeconds: player.getCurrentTime() || 0 };
  if (player.getPlayerState() === window.YT.PlayerState.PAUSED) player.cueVideoById(at);
  else { player.loadVideoById(at); waitForPicture(); }
}

async function start() {
  onScreen = null;
  setState('film');
  say(turnHint());
  waitForPicture();
  // already loaded: open inside the tap itself, so the browser allows the sound
  if (window.YT?.Player) return open(videoId());
  const loaded = await Promise.race([api, new Promise((r) => setTimeout(r, 6000, false))]);
  if (loaded) open(videoId());
  else openPlain(videoId());
}

function finish() {
  clearTimeout(nudge);
  player?.destroy();
  player = null; ready = false; onScreen = null;
  film.replaceChildren();
  say();
  setState('end');
}

// ── hands ─────────────────────────────────────────────
$('play').addEventListener('click', start);

langs.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-lang]');
  if (!b || b.dataset.lang === lang) return;
  lang = b.dataset.lang;
  const url = new URL(location.href);
  if (lang === 'pt') url.searchParams.delete('lang'); else url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
  write();
  if (document.body.dataset.state === 'film') say(turnHint());
  swap();
});

upright.addEventListener('change', () => {
  if (document.body.dataset.state !== 'film') return;
  say(turnHint());
  swap();
});

write();
