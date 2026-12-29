(() => {
const $ = (s) => document.getElementById(s), D = window.TWINTENT, still = matchMedia('(prefers-reduced-motion:reduce)').matches;

// the hat
const say = $('say'), stage = $('stage'), hat = (off) => { stage.classList.toggle('off', off); say.setAttribute('aria-pressed', off);
  say.lastElementChild.innerHTML = off ? '“<b>Put it back</b>, please.”' : '“<b>Take the hat off</b> my cat.”'; };
say.onclick = () => hat(!stage.classList.contains('off'));

// the email scene plays once when it comes into view
const scene = $('scene');
if (!still && 'IntersectionObserver' in window) { const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { scene.classList.add('play'); o.disconnect(); } }, { threshold: .35 }); o.observe(scene); }

// tabs
const tabs = (box, names, show) => { const b = names.map((n, i) => { const e = document.createElement('button'); e.type = 'button'; e.textContent = n; e.setAttribute('role', 'tab'); e.onclick = () => pick(i);
    e.onkeydown = (k) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[k.key]; if (d) { const j = (i + d + names.length) % names.length; pick(j); b[j].focus(); } }; box.append(e); return e; });
  const pick = (i) => { b.forEach((e, j) => { e.setAttribute('aria-selected', i === j); e.tabIndex = i === j ? 0 : -1; }); show(i); }; pick(0); };

// the table
const board = $('board'), M = D.models, V = D.views; let view = 0, by = 'macro', down = true;
const draw = () => { const C = V[view].cols; if (!C.some((c) => c[0] === by) && by !== 'name') { by = C[0][0]; down = true; }
  const best = Object.fromEntries(C.map(([k]) => [k, k === 'params' ? null : Math.max(...M.map((m) => m[k]))]));
  const rows = [...M].sort((p, q) => (by === 'name' ? q.name.localeCompare(p.name) : q[by] - p[by]) * (down ? 1 : -1));
  const head = [['name', 'Model'], ...C].map(([k, t]) => `<th scope="col" tabindex="0" data-k="${k}"${k === by ? ` aria-sort="${down ? 'descending' : 'ascending'}"` : ''}>${t}</th>`).join('');
  board.innerHTML = `<thead><tr>${head}</tr></thead><tbody>${rows.map((m) => `<tr><td>${m.name}${m.closed ? '<span class="pill">closed</span>' : ''}${m.korean ? '<sup>†</sup>' : ''}</td>${C.map(([k]) => { const t = k === 'params' ? (m[k] ? m[k].toLocaleString('en') : '–') : m[k].toFixed(1); return `<td>${m[k] === best[k] ? `<b>${t}</b>` : t}</td>`; }).join('')}</tr>`).join('')}</tbody>`; };
const sort = (e) => { const h = e.target.closest('th[data-k]'); if (!h || (e.type === 'keydown' && e.key !== 'Enter')) return; down = by === h.dataset.k ? !down : true; by = h.dataset.k; draw(); if (e.type === 'keydown') board.querySelector(`[data-k="${by}"]`).focus(); };
board.addEventListener('click', sort); board.addEventListener('keydown', sort);
tabs($('views'), V.map((v) => v.name), (i) => { view = i; draw(); });
const top = (a) => Math.max(...a.map((m) => m.macro)).toFixed(1) + '%'; $('best').textContent = top(M); $('bestopen').textContent = top(M.filter((m) => !m.closed));
$('low').textContent = M.filter((m) => m.B === Math.min(m.A, m.B, m.C, m.D)).length;
document.querySelectorAll('.nm').forEach((e) => { e.textContent = M.length; });

// lines from explicit to indirect
{ const K = ['explicit', 'natural', 'indirect'], N = ['Explicit', 'Natural', 'Indirect'], W = 640, H = 390, L = 46, R = 66, T = 16, B = 42, lo = 56, hi = 95;
  const x = (i) => L + 34 + (W - L - R - 34) * i / 2, y = (v) => T + (H - T - B) * (hi - v) / (hi - lo), avg = K.map((k) => M.reduce((s, m) => s + m[k], 0) / M.length), pts = (a) => a.map((v, i) => `${x(i)},${y(v).toFixed(1)}`).join(' ');
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Intent accuracy falls from explicit to indirect requests: on average ${avg.map((v) => v.toFixed(1)).join(', ')}">`;
  for (const v of [60, 70, 80, 90]) s += `<path d="M${L} ${y(v)}H${W - R + 14}" stroke="#E3DEEE"/><text x="${L - 9}" y="${y(v) + 5}" text-anchor="end" font-size="14" fill="#5B536F">${v}</text>`;
  s += N.map((n, i) => `<text x="${x(i)}" y="${H - 10}" text-anchor="middle" font-size="16" font-weight="600" fill="#1E1B2D">${n}</text>`).join('');
  s += M.map((m, j) => `<polyline class="m" data-j="${j}" points="${pts(K.map((k) => m[k]))}" fill="none" stroke="#B9B2CC" stroke-width="1.8" stroke-linejoin="round"/>`).join('');
  s += `<polyline points="${pts(avg)}" fill="none" stroke="#4B62D9" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` + avg.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="6" fill="#4B62D9" stroke="#fff" stroke-width="2"/><text x="${x(i)}" y="${y(v) - 14}" text-anchor="middle" font-size="17" font-weight="700" fill="#1E1B2D" stroke="#fff" stroke-width="5" paint-order="stroke">${v.toFixed(1)}</text>`).join('');
  s += `<text x="${x(2) + 14}" y="${y(avg[2]) + 5}" font-size="15" font-weight="600" fill="#1E1B2D" stroke="#fff" stroke-width="5" paint-order="stroke">average</text></svg><div class="tip"></div>`;
  const box = $('slope'); box.innerHTML = s; const svg = box.firstChild, tip = box.lastChild, li = [...svg.querySelectorAll('.m')]; let on = null;
  const clear = () => { if (on) { on.setAttribute('stroke', '#B9B2CC'); on.setAttribute('stroke-width', 1.8); on = null; } tip.style.opacity = 0; };
  svg.onpointerleave = clear;
  svg.onpointermove = (e) => { const r = svg.getBoundingClientRect(), u = (e.clientX - r.left) * W / r.width, w = (e.clientY - r.top) * H / r.height, t = Math.max(0, Math.min(1.999, (u - x(0)) / (x(1) - x(0)))), i = t | 0, f = t - i;
    let b = 26, j = -1; M.forEach((m, n) => { const d = Math.abs(y(m[K[i]] + (m[K[i + 1]] - m[K[i]]) * f) - w); if (d < b) { b = d; j = n; } }); clear(); if (j < 0) return;
    on = li[j]; on.setAttribute('stroke', '#1E1B2D'); on.setAttribute('stroke-width', 3); const m = M[j]; tip.innerHTML = `<b>${m.name}</b><br>${K.map((k) => m[k].toFixed(1)).join(' → ')}`; tip.style.opacity = 1;
    const p = box.parentNode.getBoundingClientRect(); tip.style.left = Math.min(e.clientX - p.left + 14, p.width - tip.offsetWidth - 8) + 'px'; tip.style.top = e.clientY - p.top - 62 + 'px'; }; }

if (D.note) $('extra').innerHTML = D.note;

// longer tool lists
{ const G = D.grow, N = G.sizes, C = ['#4B62D9', '#D0563F', '#1F9A78', '#B7791F', '#8E4EC6', '#2B8FB8'], W = 640, H = 500, L = 40, R = 14, T = 10, B = 58;
  const all = G.models.flatMap((m) => m.success.filter((v) => v !== null)), lo = Math.floor(Math.min(...all) - 1), hi = Math.ceil(Math.max(...all) + .5);
  const x = (i) => L + 26 + (W - L - R - 82) * i / (N.length - 1), y = (v) => T + (H - T - B) * (hi - v) / (hi - lo), n = (v) => v.toLocaleString('en'), f = (v) => v === null ? '–' : v.toFixed(1), F = { square: (a, b, c) => `<rect x="${a - 5}" y="${b - 5}" width="10" height="10" fill="${c}" stroke="#fff" stroke-width="1.5"/>`, dot: (a, b, c) => `<circle cx="${a}" cy="${b}" r="5.5" fill="${c}" stroke="#fff" stroke-width="1.5"/>`, tri: (a, b, c) => `<path d="M${a} ${b - 7}l7 12h-14z" fill="${c}" stroke="#fff" stroke-width="1.5"/>`, dia: (a, b, c) => `<path d="M${a} ${b - 7.5}l7.5 7.5l-7.5 7.5l-7.5 -7.5z" fill="${c}" stroke="#fff" stroke-width="1.5"/>` };
  F.x = (a, b, c) => `<path d="M${a - 7} ${b - 7}l14 14m0 -14l-14 14" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M${a - 7} ${b - 7}l14 14m0 -14l-14 14" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/>`;
  const mk = ['dot', 'square', 'dia', 'tri', 'dot', 'square'], ls = (j) => j > 2 ? ' stroke-dasharray="7 5"' : '';
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Task success by number of tools. ${G.models.map((m) => `${m.name}: ${m.success.map(f).join(', ')}`).join('. ')}">`;
  s += `<path d="M${L} ${y(lo)}H${W - R}" stroke="#B9B2CC"/>`;
  for (let v = Math.ceil(lo / 5) * 5; v <= hi; v += 5) s += `<path d="M${L} ${y(v)}H${W - R}" stroke="#E3DEEE"/><text x="${L - 9}" y="${y(v) + 5}" text-anchor="end" font-size="14" fill="#5B536F">${v}</text>`;
  s += N.map((v, i) => `<text x="${x(i)}" y="${H - 32}" text-anchor="middle" font-size="16" font-weight="600" fill="#1E1B2D">${n(v)}</text>`).join('') + `<text x="${(x(0) + x(N.length - 1)) / 2}" y="${H - 8}" text-anchor="middle" font-size="14.5" fill="#5B536F">tools in the list</text>`;
  s += G.models.map((m, j) => { const P = m.success.map((v, i) => [x(i), v]).filter((p) => p[1] !== null).map(([a, v]) => [a, +y(v).toFixed(1)]); return `<g class="g" data-j="${j}"><polyline points="${P.join(' ')}" fill="none" stroke="${C[j]}" stroke-width="3"${ls(j)} stroke-linejoin="round" stroke-linecap="round"/>${P.map(([a, b], k) => F[k === P.length - 1 && P.length < N.length ? 'x' : mk[j]](a, b, C[j])).join('')}</g>`; }).join('');
  const E = G.models.map((m) => { const k = m.success.findLastIndex((v) => v !== null); return { k, v: m.success[k], t: `−${m.drop.toFixed(1)}` }; });
  s += E.map((e) => `<text x="${x(e.k) + 12}" y="${y(e.v) + (e.k < N.length - 1 ? -7 : 6)}" font-size="17" font-weight="700" fill="#1E1B2D" stroke="#fff" stroke-width="4" paint-order="stroke">${e.t}</text>`).join(''); $('lo').textContent = lo;
  const box = $('grow'); box.innerHTML = s + `</svg><ul class="leg">${G.models.map((m, j) => `<li><svg viewBox="0 0 34 16" aria-hidden="true"><path d="M1 8H33" stroke="${C[j]}" stroke-width="3"${j > 2 ? ' stroke-dasharray="6 4"' : ''}/>${F[mk[j]](17, 8, C[j])}</svg>${m.name}</li>`).join('')}</ul><p class="legx"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12m0 -12l-12 12" stroke="#1E1B2D" stroke-width="3.2" stroke-linecap="round"/></svg>stops at 500: a list of 1,000 tools fills most of the context window of this model</p><div class="tip"></div>`; const svg = box.firstChild, tip = box.lastChild;
  svg.onpointerleave = () => { tip.style.opacity = 0; };
  svg.onpointermove = (e) => { const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(N.length - 1, Math.round(((e.clientX - r.left) * W / r.width - x(0)) / (x(1) - x(0)))));
    tip.innerHTML = `<b>${n(N[i])} tools</b><br>${G.models.filter((m) => m.success[i] !== null).sort((a, b) => b.success[i] - a.success[i]).map((m) => `${m.name} ${f(m.success[i])}`).join('<br>')}`; tip.style.opacity = 1;
    const p = box.parentNode.getBoundingClientRect(); tip.style.left = Math.min(e.clientX - p.left + 14, p.width - tip.offsetWidth - 8) + 'px'; tip.style.top = e.clientY - p.top - tip.offsetHeight - 12 + 'px'; };
  const long = G.models.filter((m) => m.success.at(-1) !== null), d = long.map((m) => m.drop.toFixed(1)).sort((a, b) => a - b), w = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
  $('drop').textContent = `${d[0]} to ${d.at(-1)}`; $('tm').textContent = w[G.models.length]; $('tl').textContent = w[long.length];
  $('growt').innerHTML = `<thead><tr><th rowspan="2" scope="col">Model</th><th colspan="4" scope="colgroup">Task success</th><th colspan="4" scope="colgroup">Intent accuracy</th></tr><tr>${[0, 1].map(() => N.map((v) => `<th scope="col">${n(v)}</th>`).join('')).join('')}</tr></thead><tbody>${G.models.map((m) => `<tr><td>${m.name}</td>${[...m.success, ...m.intent].map((v) => `<td>${f(v)}</td>`).join('')}</tr>`).join('')}</tbody>`; }

// items
tabs($('extabs'), D.examples.map((e) => e.modality), (i) => { const e = D.examples[i], P = [['Explicit', 'peri'], ['Natural', 'lilac'], ['Indirect', 'coral']];
  $('ex').innerHTML = `<div class="l"><div><h3>Attached</h3>${e.file}</div><div><h3>Tool list, ${e.count} tools</h3><ul class="tl">${e.tools.map(([n, c]) => `<li class="${c || ''}">${n}</li>`).join('')}<li class="m">and ${e.count - e.tools.length} more</li></ul></div>${e.key ? `<p class="key">${e.key}</p>` : ''}</div>
  <div class="r"><div class="q">${P.map(([n, c], j) => `<div><span class="pill ${c}">${n}</span><q>${e.query[j]}</q></div>`).join('')}</div><div class="ans"><b class="${e.type.toLowerCase()}">${e.type}</b><p><strong>${e.decision}</strong><span>${e.why}</span></p></div></div>`; });

// BibTeX
$('copy').onclick = async () => { const t = $('bib').textContent, b = $('copy'); try { await navigator.clipboard.writeText(t); } catch { const r = document.createRange(); r.selectNodeContents($('bib')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); s.removeAllRanges(); } b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1600); };
})();
