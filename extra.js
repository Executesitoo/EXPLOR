// Temas, iconos, cuentas y chat (todo se guarda en este PC)
const get = (k, d) => JSON.parse(localStorage.getItem(k) || 'null') ?? d;
const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const me = () => get('users', {})[get('session', '')];
const premium = () => me()?.num === 1 || !!me()?.key;
// Cada cuenta recibe un código en orden: 1EX, 2EX, 3EX... 1EX es Premium y el resto lo activa con un código
const nextNum = users => Math.max(0, ...Object.values(users).map(u => u.num || 0)) + 1;
{
  const users = get('users', {});
  Object.values(users).forEach(u => { u.num ||= nextNum(users); delete u.premium; });
  put('users', users);
}

const THEMES = [ // nombre, fondo, superficie, acento 1, acento 2, es premium
  ['Aurora', '#0d0b1f', '#211c45', '#8b6cff', '#ff5fb0'],
  ['Océano', '#04141f', '#0d2c40', '#21c8f6', '#3ee8a6'],
  ['Atardecer', '#1d0b14', '#3d1728', '#ff7a45', '#ffcf4a', 1],
  ['Neón', '#07060f', '#1a1035', '#00f5d4', '#f15bf5', 1],
  ['Oro', '#141005', '#2e2611', '#ffd56b', '#ff9f1c', 1],
  ['Cereza', '#1a0610', '#3a0f24', '#ff3d71', '#a855f7', 1]
];
const ICONS = [['🧭'], ['🌍'], ['🚀', 1], ['🐱', 1], ['💎', 1], ['🔥', 1]];

function theme(t) {
  ['bg', 'card', 'a', 'b'].forEach((k, i) => document.body.style.setProperty('--' + k, t[i + 1]));
}
function icon(e) {
  const c = el('canvas', { width: 256, height: 256 }), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 256, 256);
  const css = getComputedStyle(document.body);
  g.addColorStop(0, css.getPropertyValue('--a')); g.addColorStop(1, css.getPropertyValue('--b'));
  x.fillStyle = g; x.beginPath(); x.roundRect(8, 8, 240, 240, 76); x.fill();
  x.font = '140px "Segoe UI Emoji", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(e, 128, 140);
  const url = c.toDataURL();
  document.querySelector('.logo').src = url; explor.icon(url);
}
function apply() {
  let t = get('theme', THEMES[0]), i = get('icon', '🧭');
  if (!premium()) {
    if (!THEMES.some(x => !x[5] && x[0] === t[0])) t = THEMES[0];
    if (!ICONS.some(x => !x[1] && x[0] === i)) i = '🧭';
  }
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
      const b = btn(t[0] + (t[5] ? ' ★' : ''), pick(t[5], () => put('theme', t)));
      b.style.background = `linear-gradient(135deg,${t[3]},${t[4]})`; return b;
    })));
    title('Icono');
    panel.append(el('div', { className: 'grid' }, ...ICONS.map(([e, p]) => btn(e + (p ? ' ★' : ''), pick(p, () => put('icon', e))))));
    title('Tu propio tema ★');
    const a = el('input', { type: 'color', value: '#8b6cff' }), b = el('input', { type: 'color', value: '#ff5fb0' });
    panel.append(el('div', { className: 'row' }, a, b, btn('Aplicar', pick(1, () => put('theme', ['Propio', '#0d0d18', '#232338', a.value, b.value, 1])))));
  },
  cuenta() {
    title('Cuenta');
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
      el('b', { textContent: m.code ? `${m.user} (${m.code})` : m.user }), m.premium ? el('span', { className: 'badge', textContent: '★ Premium' }) : '',
      el('div', { textContent: m.text }))));
    const input = el('input', { placeholder: 'Escribe un mensaje', maxLength: 300 });
    input.onkeydown = e => {
      if (e.key !== 'Enter' || !input.value.trim()) return;
      put('chat', [...get('chat', []), { user: name, code: u.num + 'EX', premium: premium(), text: input.value.trim() }].slice(-100));
      show('chat');
    };
    panel.append(list, input); list.scrollTop = list.scrollHeight; input.focus();
  }
};
for (const n of ['chat', 'cuenta', 'estilo']) document.getElementById('b-' + n).onclick = () => show(open === n ? null : n);
addEventListener('storage', e => { if (e.key === 'chat' && open === 'chat') show('chat'); });
apply();
