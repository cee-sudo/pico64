// shared by index.html (the manual) and production.html (the outline)
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const nav = $('nav'), links = $$('nav a[href^="#"]'), secs = $$('main section');
const linkOf = id => links.find(a => a.hash === '#' + id);

// contents: highlight the section on screen; the menu button on small screens
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting && linkOf(e.target.id)) { links.forEach(a => a.classList.remove('active')); linkOf(e.target.id).classList.add('active'); }
}), { rootMargin: '-10% 0px -80% 0px' });
secs.forEach(s => io.observe(s));
$('#menu').onclick = () => nav.classList.toggle('open');
links.forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

// search (manual): show only the sections that contain every word; "/" focuses it, Esc clears it
const q = $('#search');
if (q) {
  q.oninput = () => {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    secs.forEach(s => {
      const hit = words.every(w => s.textContent.toLowerCase().includes(w));
      s.classList.toggle('hidden', !hit);
      if (linkOf(s.id)) linkOf(s.id).style.display = hit ? '' : 'none';
      n += hit;
    });
    $('#none').hidden = n > 0;
  };
  addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
    if (e.key === 'Escape' && document.activeElement === q) { q.value = ''; q.oninput(); q.blur(); }
  });
}

// checklists (outline): every <li> becomes a box, remembered in this browser
const KEY = 'pico64-production-outline';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const lists = $$('ul.check');
lists.forEach(ul => {
  const sec = ul.closest('section');
  sec.querySelector('h2').insertAdjacentHTML('afterend', '<p class="progress"><i></i><span></span></p>');
  $$('li', ul).forEach((li, k) => {
    const id = sec.id + '-' + k;
    li.innerHTML = `<input type="checkbox" id="${id}"${saved[id] ? ' checked' : ''}><label for="${id}">${li.innerHTML}</label>`;
  });
});
const refresh = () => lists.forEach(ul => {
  const sec = ul.closest('section'), all = $$('input', ul).length, done = $$('input:checked', ul).length;
  $('.progress i', sec).style.setProperty('--w', done / all * 100 + '%');
  $('.progress span', sec).textContent = `${done} of ${all}`;
  const sm = $('small', linkOf(sec.id) || document.createElement('a'));
  if (sm) { sm.textContent = `${done}/${all}`; sm.classList.toggle('done', done === all); }
});
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };
addEventListener('change', e => { if (e.target.type === 'checkbox') { saved[e.target.id] = e.target.checked; store(); refresh(); } });
const reset = $('#reset');
if (reset) reset.onclick = () => { $$('ul.check input').forEach(b => { b.checked = false; saved[b.id] = false; }); store(); refresh(); };
refresh();

// the schedule (outline): bars and gates drawn from their rows
const chart = $('#chart');
if (chart) {
  const rows = [['0 Pre-production', 0, 1], ['1 Vertical slice', 1, 3], ['2 Asset kit', 3, 5], ['3 Spaces', 4, 14],
    ['4 Characters, animation', 4, 12], ['5 Narrative, cutscenes', 8, 13], ['6 Content, audio, UI', 5, 15], ['7 Polish, test, release', 15, 18]];
  const gates = [['Slice review', 3, 'middle', '#6b7286', 0], ['Content lock', 15, 'end', '#ff4d6d', -10], ['Release', 18, 'end', '#6b7286', 4]];
  const X = m => 200 + m * 28, T = 132, H = T + rows.length * 30 + 16;
  let s = `<svg viewBox="0 0 760 ${H}" role="img" aria-label="Example schedule: about 18 months from pitch to release" font-size="13">
    <text x="16" y="26" fill="#e6e8ee" font-size="15" font-weight="600">Example: one person, part-time, a small game (about 18 months)</text>
    <text x="16" y="46" fill="#9aa1b2" font-size="12">Months from the start; phases overlap once the slice is proven</text>`;
  for (let m = 0; m <= 18; m += 3) s += `<line x1="${X(m)}" x2="${X(m)}" y1="${T - 12}" y2="${H - 8}" stroke="#2a2f3d"/><text x="${X(m)}" y="${T - 18}" text-anchor="middle" fill="#6b7286" font-size="12">${m}</text>`;
  gates.forEach(([n, m, a, c, dx]) => s += `<line x1="${X(m)}" x2="${X(m)}" y1="${T - 12}" y2="${H - 8}" stroke="${c}" stroke-dasharray="4 4"/><path d="M${X(m)} ${T - 50}l7 7l-7 7l-7-7z" fill="${c}"/><text x="${X(m) + dx}" y="${T - 56}" text-anchor="${a}" fill="${c === '#ff4d6d' ? '#e6e8ee' : '#9aa1b2'}" font-size="12">${n}</text>`);
  rows.forEach(([n, a, b], i) => { const y = T + i * 30 + 6; s += `<text x="16" y="${y + 4}" fill="#e6e8ee">${n}</text><rect x="${X(a)}" y="${y - 8}" width="${X(b) - X(a)}" height="16" rx="8" fill="#7dd3fc" fill-opacity=".16" stroke="#7dd3fc" stroke-opacity=".6"/>`; });
  chart.innerHTML = s + '</svg>';
}
