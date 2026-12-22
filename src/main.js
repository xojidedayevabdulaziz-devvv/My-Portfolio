import '@fontsource-variable/handjet';
import '@fontsource-variable/golos-text';
import './style.css';
import { person, photos, languages, text } from './content.js';
import { createOS, h, langSwitch, paintScreen } from './os.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage'), hud = $('hud'), enter = $('enter'), osRoot = $('os'), boot = $('boot');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get: () => { try { return localStorage.getItem('lang'); } catch { return null; } }, set: (l) => { try { localStorage.setItem('lang', l); } catch { /* xotira yopiq */ } } };
const guess = () => [store.get(), ...(navigator.languages || [])].map((l) => l?.slice(0, 2)).find((l) => text[l]) || 'uz';

let lang = guess(), scene = null, state = 'boot', busy = false;

function setLang(l) {
  lang = l; store.set(l);
  document.documentElement.lang = l;
  document.title = `${person.name[l]}, ${text[l].role}`;
  drawHud(); enter.textContent = text[l].enter;
  os.refresh(); paint();
}
const paint = () => scene?.drawScreen((g, w, ht) => paintScreen(g, w, ht, lang));
const os = createOS(osRoot, { getLang: () => lang, setLang, onLeave: leave });

function drawHud() {
  hud.replaceChildren(h('p', { class: 'who' }, person.name[lang]), h('p', { class: 'role' }, text[lang].role), langSwitch(() => lang, setLang, text[lang].language));
}

function placeOS() {
  const full = !scene || scene.isFull();
  osRoot.classList.toggle('full', full);
  osRoot.removeAttribute('style');
  if (!full) { const r = scene.screenRect(); for (const k in r) osRoot.style[k] = r[k] + 'px'; }
}

async function openComputer(section) {
  if (busy) return; busy = true;
  hud.hidden = enter.hidden = true;
  await scene?.go('screen', 1.7);
  state = 'os'; placeOS(); osRoot.hidden = false; os.resetPositions(); os.open(section || 'home', true);
  osRoot.classList.remove('off');
  scene?.pause(); busy = false;
}

async function leave() {
  if (busy) return;
  if (!scene) { location.reload(); return; }
  busy = true; osRoot.hidden = true; state = 'room';
  await scene.go('desk', 1.5);
  hud.hidden = enter.hidden = false; busy = false; enter.focus();
}

async function start(l) {
  setLang(l); boot.classList.add('gone'); setTimeout(() => boot.remove(), 500);
  if (!scene) { openComputer(); return; }
  busy = true; await scene.go('desk', 2.6); busy = false; state = 'room';
  hud.hidden = enter.hidden = false; enter.focus({ focusVisible: false });
}

enter.addEventListener('click', () => openComputer());
addEventListener('resize', () => { scene?.layout(); if (state === 'os') { placeOS(); os.resetPositions(); } });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && state === 'os' && !document.querySelector('dialog[open]')) leave(); });

// --- Kirish oynasi: tilni tanlash bilan boshlanadi
const pickLine = h('p', { class: 'pick' }, text[lang].loading);
boot.append(h('div', { class: 'card' }, h('h1', {}, person.name[lang]), h('p', { class: 'role' }, text[lang].role), pickLine, h('div', { class: 'choices' })));

(async () => {
  await Promise.all(['600 40px "Handjet Variable"', '500 16px "Golos Text Variable"'].map((f) => document.fonts.load(f, 'AbЖoʻ'))).catch(() => {});
  try {
    const { createScene } = await import('./scene.js');
    scene = createScene(stage, { photos, reduced, onPick: (p) => openComputer(p === 'computer' ? 'home' : p) });
    paint();
  } catch (e) { console.warn('3D ishlamadi, oddiy ko‘rinish ochiladi:', e); stage.replaceChildren(); }
  pickLine.textContent = text[lang].pick;
  boot.querySelector('.choices').append(...Object.entries(languages).map(([l, name]) => h('button', { type: 'button', class: l === lang ? 'btn primary' : 'btn', lang: l, onclick: () => start(l) }, name)));
})();
