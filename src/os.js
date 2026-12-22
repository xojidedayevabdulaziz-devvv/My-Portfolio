import { person, projects, photos, languages, text } from './content.js';

// Kichik DOM yordamchisi: h('div', { class: 'x', onclick }, bolalar...)
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== false) el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((k) => k != null && k !== false));
  return el;
}

const ICONS = {
  portfolio: ['#1c62b8', 'M3 4h26v20H3z', '#fff', 'M6 9h20v12H6z', '#c4202f', 'M3 4h26v4H3z M12 26h8v3h-8z'],
  childhood: ['#fff', 'M4 3h24v26H4z', '#5fa3d3', 'M7 6h18v16H7z', '#121a33', 'M13 9h6v5h-6z M10 16h12v6H10z'],
  karate: ['#c4202f', 'M2 11h28v6H2z M8 17h5v11H7z M19 17h5l2 11h-6z', '#8f131f', 'M12 9h8v10h-8z', '#e2a92e', 'M7 25h5v2H7z M20 25h5v2h-5z'],
  terminal: ['#121a33', 'M2 4h28v24H2z', '#fff', 'M6 10h3v3H6z M9 13h3v3H9z M6 16h3v3H6z M14 19h8v3h-8z', '#c4202f', 'M2 4h28v3H2z'],
};
const icon = (name) => {
  const p = ICONS[name], box = h('span', { class: 'ico', 'aria-hidden': 'true' });
  let s = '<svg viewBox="0 0 32 32" shape-rendering="crispEdges">';
  for (let i = 0; i < p.length; i += 2) s += `<path fill="${p[i]}" d="${p[i + 1]}"/>`;
  box.innerHTML = s + '</svg>'; return box;
};

export function createOS(root, { getLang, setLang, onLeave }) {
  let section = 'home', z = 1, wins = {}, termLog = null;
  const t = () => text[getLang()];
  const L = (o) => o[getLang()];
  const sections = () => ['home', 'about', 'work', ...(projects.length ? ['projects'] : []), 'oscp', 'karate', 'childhood', 'now', 'contact'];

  const heading = (s) => h('h1', { tabindex: '-1' }, t().nav[s]);
  const photo = (src, caption, cls, w, ht) => h('figure', { class: cls },
    h('button', { type: 'button', class: 'shot', 'aria-label': `${t().openPhoto}: ${caption}`, onclick: () => zoom(src, caption) },
      h('img', { src, alt: caption, width: w, height: ht, decoding: 'async' })),
    h('figcaption', {}, caption));

  const pages = {
    home: () => [
      h('div', { class: 'hero' },
        h('div', {}, h('h1', { class: 'name', tabindex: '-1' }, ...L(person.name).split(' ').map((w) => h('span', {}, w + ' '))), h('p', { class: 'lead' }, t().home.line)),
        h('img', { class: 'portrait', src: photos.work, alt: t().now.work, width: 1440, height: 1120 })),
      h('dl', { class: 'facts' }, t().home.facts.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
    ],
    about: () => [heading('about'), h('p', { class: 'fullname' }, L(person.full)), ...t().about.map(([a, b]) => h('section', {}, h('h2', {}, a), h('p', {}, b)))],
    work: () => [heading('work'),
      h('section', {}, h('h2', {}, t().work.jobTitle), h('p', {}, t().work.job)),
      h('section', {}, h('h2', {}, t().work.skillsTitle), h('dl', { class: 'skills' }, t().work.skills.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))))],
    projects: () => [heading('projects'), ...projects.map((p) => h('section', {}, h('h2', {}, p.url ? h('a', { href: p.url, target: '_blank', rel: 'noopener' }, p.title) : p.title), h('p', {}, L(p.text))))],
    oscp: () => [heading('oscp'), h('p', { class: 'huge' }, t().oscp.big), ...t().oscp.text.map((p) => h('p', { class: 'lead' }, p)), photos.oscp && photo(photos.oscp, t().oscp.photo, 'cert', 1280, 989), h('p', { class: 'note' }, t().oscp.note)],
    karate: () => [heading('karate'), h('div', { class: 'split' },
      h('div', {}, h('ul', { class: 'titles' }, t().karate.titles.map((x) => h('li', {}, x))), h('p', {}, t().karate.text)),
      photo(photos.podium, t().childhood.podium, 'tall', 873, 2106))],
    childhood: () => [heading('childhood'), h('p', { class: 'lead' }, t().childhood.text), h('div', { class: 'gallery' },
      photo(photos.gi, t().childhood.gi, 'tall', 777, 1962), photo(photos.podium, t().childhood.podium, 'tall', 873, 2106))],
    now: () => [heading('now'), h('p', { class: 'lead' }, t().now.text), h('div', { class: 'gallery now' },
      photo(photos.work, t().now.work, 'wide', 1440, 1120), photo(photos.car, t().now.car, 'tall', 1200, 1600))],
    contact: () => [heading('contact'), h('p', { class: 'lead' }, t().contact.text), h('p', { class: 'handle' }, '@' + person.tiktok),
      h('p', {}, h('a', { class: 'btn primary', href: 'https://www.tiktok.com/@' + person.tiktok, target: '_blank', rel: 'noopener' }, t().contact.link))],
  };

  function zoom(src, caption) {
    const d = h('dialog', { class: 'viewer', 'aria-label': caption },
      h('img', { src, alt: caption }), h('div', { class: 'viewer-bar' }, h('span', {}, caption), h('button', { type: 'button', class: 'btn', onclick: () => d.close() }, t().close)));
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    root.append(d); d.showModal();
  }

  const desk = h('div', { class: 'desk' }), bar = h('footer', { class: 'bar' });
  root.append(desk, bar);

  function focusWin(id) {
    if (!wins[id]) return;
    wins[id].style.zIndex = ++z;
    for (const [k, w] of Object.entries(wins)) w.classList.toggle('active', k === id);
    for (const b of bar.querySelectorAll('[data-win]')) b.setAttribute('aria-pressed', String(b.dataset.win === id));
  }

  function makeWin(id, title, body) {
    const head = h('div', { class: 'title' }, h('span', {}, title), h('button', { type: 'button', class: 'x', 'aria-label': `${t().close}: ${title}`, onclick: () => closeWin(id) }));
    const w = h('section', { class: `win win-${id}`, 'aria-label': title }, head, body);
    w.addEventListener('pointerdown', () => focusWin(id));
    head.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || root.classList.contains('full')) return;
      const sx = e.clientX - w.offsetLeft, sy = e.clientY - w.offsetTop;
      head.setPointerCapture(e.pointerId);
      const move = (m) => {
        w.style.left = Math.max(80 - w.offsetWidth, Math.min(desk.clientWidth - 80, m.clientX - sx)) + 'px';
        w.style.top = Math.max(0, Math.min(desk.clientHeight - 34, m.clientY - sy)) + 'px';
      };
      head.addEventListener('pointermove', move);
      head.addEventListener('lostpointercapture', () => head.removeEventListener('pointermove', move), { once: true });
    });
    return w;
  }

  function closeWin(id) {
    wins[id]?.remove(); delete wins[id]; if (id === 'terminal') termLog = null;
    drawBar(); const next = Object.keys(wins)[0]; if (next) focusWin(next);
    else desk.querySelector('.icon')?.focus();
  }

  function portfolioBody() {
    const page = h('article', { class: `page p-${section}` }, pages[section]());
    const nav = h('nav', { class: 'nav', 'aria-label': t().sections }, sections().map((s) =>
      h('button', { type: 'button', 'aria-current': s === section ? 'page' : false, onclick: () => open(s, true) }, t().nav[s])));
    return h('div', { class: 'body' }, nav, page);
  }

  function open(s = section, focus = false) {
    section = s;
    const body = portfolioBody();
    if (wins.portfolio) {
      const old = wins.portfolio.querySelector('.body'), x = old.querySelector('.nav').scrollLeft;
      old.replaceWith(body); body.querySelector('.nav').scrollLeft = x;
    } else { wins.portfolio = makeWin('portfolio', L(person.name), body); desk.append(wins.portfolio); drawBar(); }
    focusWin('portfolio');
    const nav = body.querySelector('.nav'), cur = nav.querySelector('[aria-current]');
    nav.scrollLeft = cur.offsetLeft - nav.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
    if (focus) body.querySelector('h1').focus({ preventScroll: true });
  }

  function terminal() {
    if (!wins.terminal) {
      termLog = h('div', { class: 'log', role: 'log' }, h('p', {}, t().term.hello));
      const input = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': t().term.input });
      const form = h('form', { onsubmit: (e) => { e.preventDefault(); run(input.value.trim()); input.value = ''; } }, h('span', {}, '$'), input);
      const body = h('div', { class: 'term', onclick: () => { if (!String(getSelection())) input.focus(); } }, termLog, form);
      wins.terminal = makeWin('terminal', t().icons.terminal, body); desk.append(wins.terminal); drawBar();
    }
    focusWin('terminal'); wins.terminal.querySelector('input').focus();
  }

  function run(raw) {
    if (!raw) return;
    const cmd = raw.toLowerCase(), out = (s) => termLog.append(h('p', {}, s));
    termLog.append(h('p', { class: 'cmd' }, '$ ' + raw));
    if (cmd === 'clear') termLog.replaceChildren();
    else if (cmd === 'help') out(`${t().term.help}: whoami, skills, oscp, karate, ${sections().filter((s) => !['oscp', 'karate'].includes(s)).join(', ')}, clear, exit`);
    else if (cmd === 'whoami') out(`${L(person.full)}. ${t().home.line}`);
    else if (cmd === 'skills') out(t().work.skills.map((s) => s[0]).join(', '));
    else if (cmd === 'exit') return closeWin('terminal');
    else if (sections().includes(cmd)) { out(t().nav[cmd]); open(cmd); }
    else out(`${raw}: ${t().term.unknown}`);
    termLog.parentElement.scrollTop = 1e6;
  }

  const time = h('time', { class: 'clock' });
  const tick = () => { time.textContent = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }); };
  tick(); setInterval(tick, 5000);

  function drawBar() {
    bar.replaceChildren(
      h('button', { type: 'button', class: 'btn leave', onclick: onLeave }, t().leave),
      h('div', { class: 'tasks' }, Object.keys(wins).map((id) => h('button', { type: 'button', class: 'btn', 'data-win': id, onclick: () => focusWin(id) }, t().icons[id]))),
      langSwitch(getLang, setLang, t().language), time);
  }

  function drawIcons() {
    desk.querySelector('.icons')?.remove();
    const item = (ic, label, fn) => h('button', { type: 'button', class: 'icon', onclick: fn }, icon(ic), h('span', {}, label));
    desk.prepend(h('div', { class: 'icons' },
      item('portfolio', t().icons.portfolio, () => open('home', true)), item('childhood', t().nav.childhood, () => open('childhood', true)),
      item('karate', t().nav.karate, () => open('karate', true)), item('terminal', t().icons.terminal, terminal)));
  }

  function refresh() {
    const had = { ...wins }; for (const w of Object.values(wins)) w.remove(); wins = {}; termLog = null;
    drawIcons(); drawBar();
    if (had.portfolio) { open(); wins.portfolio.style.left = had.portfolio.style.left; wins.portfolio.style.top = had.portfolio.style.top; }
    if (had.terminal) { terminal(); if (had.portfolio?.classList.contains('active')) focusWin('portfolio'); }
  }
  // Oyna o'lchami o'zgarganda surilgan oynalar joyiga qaytadi
  const resetPositions = () => { for (const w of Object.values(wins)) w.style.left = w.style.top = ''; };
  return { open, refresh, resetPositions };
}

export function langSwitch(getLang, setLang, label) {
  return h('div', { class: 'langs', role: 'group', 'aria-label': label }, Object.keys(languages).map((l) =>
    h('button', { type: 'button', lang: l, 'aria-label': languages[l], 'aria-pressed': String(l === getLang()), onclick: () => setLang(l) }, { uz: 'O‘z', ru: 'Ру', en: 'En' }[l])));
}

// 3D monitorda ko'rinadigan rasm: haqiqiy ish stoliga o'xshash
export function paintScreen(g, w, ht, lang) {
  const t = text[lang], f = (s, wt = 600) => `${wt} ${s}px "Handjet Variable"`;
  g.fillStyle = '#1c62b8'; g.fillRect(0, 0, w, ht); g.fillStyle = '#5fa3d3'; g.fillRect(0, ht * 0.62, w, ht);
  g.fillStyle = '#f7f9fb'; g.fillRect(0, ht - 62, w, 62);
  g.fillStyle = '#121a33'; g.fillRect(168, 34, w - 202, ht - 130); g.fillStyle = '#fff'; g.fillRect(172, 38, w - 210, ht - 138);
  g.fillStyle = '#c4202f'; g.fillRect(172, 38, w - 210, 52);
  g.fillStyle = '#fff'; g.font = f(36); g.textBaseline = 'middle'; g.fillText(person.name[lang], 192, 65);
  g.fillStyle = '#e8eff6'; g.fillRect(172, 90, 270, ht - 190);
  g.fillStyle = '#121a33'; g.font = f(32, 500);
  ['about', 'work', 'oscp', 'karate', 'childhood', 'contact'].forEach((s, i) => g.fillText(t.nav[s], 192, 136 + i * 58, 236));
  const words = person.name[lang].split(' '); g.font = f(170, 700);
  words.forEach((word, i) => g.fillText(word, 490, 300 + i * 150, w - 560));
  g.fillStyle = '#c4202f'; g.fillRect(490, 545, 460, 18);
  g.fillStyle = '#121a33'; g.font = f(64, 500); g.fillText(t.role, 490, 640, w - 560);
  g.font = f(36, 500); g.fillText(t.icons.portfolio, 24, ht - 30);
}
