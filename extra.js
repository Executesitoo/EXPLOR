// Temas, iconos, cuentas y chat (todo se guarda en este PC)
const get = (k, d) => JSON.parse(localStorage.getItem(k) || 'null') ?? d;
const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const me = () => get('users', {})[get('session', '')];
const premium = () => true; // Premium para todos
// Cada cuenta recibe un código en orden: 1EX, 2EX, 3EX... 1EX es Premium y el resto lo activa con un código
const nextNum = users => Math.max(0, ...Object.values(users).map(u => u.num || 0)) + 1;
{
  const users = get('users', {});
  Object.values(users).forEach(u => { u.num ||= nextNum(users); delete u.premium; });
  put('users', users);
}

const THEMES = [ // nombre, fondo, superficie, acento 1, acento 2
  ['Aurora', '#0d0b1f', '#211c45', '#8b6cff', '#ff5fb0'],
  ['Océano', '#04141f', '#0d2c40', '#21c8f6', '#3ee8a6'],
  ['Atardecer', '#1d0b14', '#3d1728', '#ff7a45', '#ffcf4a'],
  ['Neón', '#07060f', '#1a1035', '#00f5d4', '#f15bf5'],
  ['Oro', '#141005', '#2e2611', '#ffd56b', '#ff9f1c'],
  ['Cereza', '#1a0610', '#3a0f24', '#ff3d71', '#a855f7'],
  ['Esmeralda', '#03140d', '#0b3326', '#2ee59d', '#a3e635'],
  ['Lava', '#180604', '#3a1208', '#ff4d2e', '#ffb300'],
  ['Hielo', '#06121c', '#14303f', '#8fe3ff', '#b69cff'],
  ['Sakura', '#190b14', '#3b1a2d', '#ff9ecb', '#ffd1a6'],
  ['Medianoche', '#05060f', '#141a3d', '#4f7cff', '#9b5cff'],
  ['Bosque', '#07110a', '#16301c', '#7bd957', '#3fbfa0'],
  ['Galaxia', '#0a0614', '#2a1052', '#c15bff', '#38bdf8'],
  ['Caramelo', '#190a10', '#3a1830', '#ff6bd6', '#6bd8ff'],
  ['Arena', '#15110a', '#33291a', '#e8b96a', '#d9776b'],
  ['Menta', '#04161a', '#0f3a3f', '#5eead4', '#fde68a']
];
// Iconos propios en SVG: [nombre, dibujo, es premium]
const W = 'fill="#fff"', D = 'fill="#171a4a"';
const ICONS = [
  ['Brújula', `<circle cx="32" cy="32" r="17" ${D}/><path d="M42 22 35 35 22 42 29 29Z" ${W}/>`],
  ['Planeta', `<circle cx="32" cy="32" r="13" ${D}/><ellipse cx="32" cy="32" rx="23" ry="7" transform="rotate(-25 32 32)" fill="none" stroke="#fff" stroke-width="3.5"/>`],
  ['Cohete', `<path d="M32 10C42 18 43 32 39 43H25C21 32 22 18 32 10Z" ${W}/><circle cx="32" cy="26" r="5" ${D}/><path d="M25 34 17 48 26 44ZM39 34 47 48 38 44ZM28 46 32 56 36 46Z" ${D}/>`, 1],
  ['Gato', `<path d="M15 14 26 22H38L49 14V36C49 46 41 52 32 52S15 46 15 36Z" ${D}/><path d="M22 33 28 36 22 38ZM42 33 36 36 42 38ZM29 42H35L32 45Z" ${W}/>`, 1],
  ['Diamante', `<path d="M19 16H45L55 28 32 52 9 28Z" ${W}/><path d="M9 28H55M19 16 26 28 32 52 38 28 45 16M26 28 32 16 38 28" fill="none" stroke="#171a4a" stroke-width="2.5"/>`, 1],
  ['Rayo', `<circle cx="32" cy="32" r="21" ${D}/><path d="M36 13 19 36H30L27 51 45 27H34Z" ${W}/>`, 1],
  ['Corona', `<path d="M12 22 22 31 32 14 42 31 52 22 48 45H16Z" fill="#ffd56b" stroke="#171a4a" stroke-width="2.5" stroke-linejoin="round"/><rect x="16" y="48" width="32" height="6" rx="2" fill="#ffd56b" stroke="#171a4a" stroke-width="2"/>`, 2]
];
const owner = () => me()?.num === 1;
const svg = (name, c1, c2) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="19" fill="url(#g)"/>${(ICONS.find(i => i[0] === name) || ICONS[0])[1]}</svg>`);
const colors = () => ['--a', '--b'].map(v => getComputedStyle(document.body).getPropertyValue(v).trim());

function theme(t) {
  ['bg', 'card', 'a', 'b'].forEach((k, i) => document.body.style.setProperty('--' + k, t[i + 1]));
}
function icon(name) {
  const img = new Image();
  img.onload = () => {
    const c = el('canvas', { width: 256, height: 256 });
    c.getContext('2d').drawImage(img, 0, 0, 256, 256);
    explor.icon(c.toDataURL());
  };
  img.src = svg(name, ...colors());
  document.querySelector('.logo').src = img.src;
  document.getElementById('b-cuenta').replaceChildren(el('img', { src: img.src, width: 22, alt: '' }));
  render(); // las pestañas usan el mismo icono
}
function apply() {
  let t = get('theme', THEMES[0]), i = get('icon', 'Brújula');
  if (!premium()) {
    if (!THEMES.some(x => !x[5] && x[0] === t[0])) t = THEMES[0];
    if (!ICONS.some(x => !x[2] && x[0] === i)) i = 'Brújula';
  }
  if (i === 'Corona' && !owner()) i = 'Brújula';
  theme(t); icon(i);
}

let panel, open;
function show(name) {
  panel?.remove(); open = name;
  if (!name) return;
  panel = el('aside', { id: 'panel' }, el('button', { className: 'ib x', textContent: '✕', onclick: () => show() }));
  document.body.append(panel);
  VIEWS[name]();
}
const title = t => panel.append(el('h2', { textContent: t }));
const btn = (text, onclick, cls = 'pill') => el('button', { textContent: text, onclick, className: cls });

const VIEWS = {
  estilo() {
    const pick = (locked, fn) => () => locked && !premium() ? show('cuenta') : (fn(), apply());
    title('Temas');
    panel.append(el('div', { className: 'grid' }, ...THEMES.map(t => {
      const b = btn(t[0], pick(t[5], () => put('theme', t)));
      b.style.background = `linear-gradient(135deg,${t[3]},${t[4]})`; return b;
    })));
    title('Icono');
    panel.append(el('div', { className: 'grid' }, ...ICONS.filter(x => x[2] !== 2 || owner()).map(([name, , p]) => {
      const x = btn('', pick(p, () => put('icon', name)));
      x.append(el('img', { src: svg(name, ...colors()), width: 44, alt: '' }), el('div', { textContent: name + (p === 2 ? ' (Owner)' : '') }));
      return x;
    })));
    title('Tu propio tema');
    const a = el('input', { type: 'color', value: '#8b6cff' }), b = el('input', { type: 'color', value: '#ff5fb0' });
    panel.append(el('div', { className: 'row' }, a, b, btn('Aplicar', pick(1, () => put('theme', ['Propio', '#0d0d18', '#232338', a.value, b.value, 1])))));
  },
  cuenta() {
    title('Cuenta');
    panel.append(el('img', { src: document.querySelector('.logo').src, width: 72, alt: '' }));
    const users = get('users', {}), name = get('session', ''), u = me();
    if (u) {
      panel.append(el('p', { textContent: `${name} · código ${u.num}EX · plan ${premium() ? 'Premium' : 'gratis'}` }),
        btn('Cerrar sesión', () => { put('session', ''); apply(); show('cuenta'); }));
      if (!premium()) {
        const code = el('input', { placeholder: 'Código Premium', maxLength: 40 }), info = el('p');
        panel.append(code, btn('Activar Premium', async () => {
          const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code.value.trim().toUpperCase()));
          const hex = [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, '0')).join('');
          if (hex !== '87ed2c26495ce93873a659f489a16c40788eff18d25fcdce0316741f8f76ba6d') return info.textContent = 'Ese código no es válido.';
          u.key = true; users[name] = u; put('users', users); apply(); show('cuenta');
        }), info);
      }
      return;
    }
    const user = el('input', { placeholder: 'Usuario', maxLength: 20 }), pass = el('input', { placeholder: 'Contraseña', type: 'password' });
    const msg = el('p');
    const enter = async create => {
      const n = user.value.trim();
      if (!n || pass.value.length < 4) return msg.textContent = 'Escribe un usuario y una contraseña de 4 caracteres o más.';
      const salt = create ? crypto.randomUUID() : users[n]?.salt;
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + pass.value));
      const hash = btoa(String.fromCharCode(...new Uint8Array(bytes)));
      if (create && Object.hasOwn(users, n)) return msg.textContent = 'Ese usuario ya existe.';
      if (!create && users[n]?.hash !== hash) return msg.textContent = 'Usuario o contraseña incorrectos.';
      if (create) { users[n] = { salt, hash, num: nextNum(users) }; put('users', users); }
      put('session', n); apply(); show('cuenta');
    };
    panel.append(user, pass, btn('Entrar', () => enter(false)), btn('Crear cuenta', () => enter(true)), msg);
  },
  chat() {
    title('Chat');
    const u = me(), name = get('session', '');
    if (!u) return panel.append(el('p', { textContent: 'Entra en tu cuenta para chatear.' }), btn('Ir a mi cuenta', () => show('cuenta')));
    const list = el('div', { id: 'msgs' }, ...get('chat', []).map(m => el('div', {},
      el('img', { src: svg(m.icon, ...colors()), width: 20, alt: '' }), ' ', el('b', { textContent: m.code ? `${m.user} (${m.code})` : m.user }), m.code === '1EX' ? el('span', { className: 'badge', textContent: 'Owner' }) : '',
      m.premium ? el('span', { className: 'badge', textContent: '★ Premium' }) : '',
      el('div', { textContent: m.text }))));
    const input = el('input', { placeholder: 'Escribe un mensaje', maxLength: 300 });
    input.onkeydown = e => {
      if (e.key !== 'Enter' || !input.value.trim()) return;
      put('chat', [...get('chat', []), { user: name, icon: get('icon', 'Brújula'), code: u.num + 'EX', premium: premium(), text: input.value.trim() }].slice(-100));
      show('chat');
    };
    panel.append(list, input); list.scrollTop = list.scrollHeight; input.focus();
  }
};
for (const n of ['chat', 'cuenta', 'estilo']) document.getElementById('b-' + n).onclick = () => show(open === n ? null : n);
addEventListener('storage', e => { if (e.key === 'chat' && open === 'chat') show('chat'); });
apply();
